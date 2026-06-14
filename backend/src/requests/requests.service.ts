import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  BookingStatus,
  Prisma,
  RequestStatus,
  RequestDinKind,
  SystemClassification,
  SystemKind,
  UserRole,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { DistributionsService } from '../distributions/distributions.service';
import type { AuthUser } from '../auth/types';
import { CreateRequestDto } from './dto/create-request.dto';
import { UpdateRequestDto } from './dto/update-request.dto';
import { AssignRequestDto } from './dto/assign-request.dto';
import { AssignBySystemsDto } from './dto/assign-by-systems.dto';
import { StatisticsQueryDto } from './dto/statistics-query.dto';
import { buildManagerStatistics } from './statistics.util';
import type { ManagerStatistics } from './statistics.types';

function isSystemKind(value: unknown): value is SystemKind {
  return (
    typeof value === 'string' &&
    (Object.values(SystemKind) as string[]).includes(value)
  );
}

function isSystemClassification(value: unknown): value is SystemClassification {
  return (
    typeof value === 'string' &&
    (Object.values(SystemClassification) as string[]).includes(value)
  );
}

@Injectable()
export class RequestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly distributions: DistributionsService,
  ) {}

  async inboxForOperator() {
    await this.distributions.refreshExpiredBookings();

    const now = new Date();
    const endOfToday = new Date(now);
    endOfToday.setHours(23, 59, 59, 999);
    const inProgressSince = new Date(now);
    inProgressSince.setDate(inProgressSince.getDate() - 90);

    return this.prisma.request.findMany({
      where: {
        OR: [
          {
            status: { in: [RequestStatus.NEW, RequestStatus.SCHEDULED] },
            installDate: { lte: endOfToday },
          },
          {
            status: RequestStatus.IN_PROGRESS,
            installDate: { gte: inProgressSince },
          },
        ],
      },
      orderBy: [{ installDate: 'asc' }, { createdAt: 'desc' }],
      include: {
        manager: true,
        addons: { include: { addon: true } },
      },
    });
  }

  async create(manager: AuthUser, dto: CreateRequestDto) {
    if (manager.role !== UserRole.MANAGER && manager.role !== UserRole.ADMIN) {
      throw new ForbiddenException();
    }

    const installDate = new Date(dto.installDate);
    if (Number.isNaN(installDate.getTime())) {
      throw new BadRequestException('Invalid installDate');
    }

    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);
    const status =
      installDate.getTime() > startOfToday.getTime()
        ? RequestStatus.SCHEDULED
        : RequestStatus.NEW;

    const mainSystemCode = dto.mainSystemCode?.trim();
    if (!mainSystemCode) {
      throw new BadRequestException('mainSystemCode is required');
    }

    const addonSystemCodes = (dto.addonSystemCodes ?? [])
      .map((c) => c.trim())
      .filter(Boolean);

    const mainSystem = await this.prisma.mainSystem.findUnique({
      where: { code: mainSystemCode },
    });
    if (!mainSystem || !mainSystem.isActive) {
      throw new BadRequestException('Unknown or inactive mainSystemCode');
    }
    if (!mainSystem.systemKind || !mainSystem.classification) {
      throw new BadRequestException(
        'Main system has no systemKind/classification configured',
      );
    }

    const resolvedKind = mainSystem.systemKind;
    const resolvedClassification = mainSystem.classification;

    const data: Prisma.RequestCreateInput = {
      manager: { connect: { id: manager.id } },
      orgName: dto.orgName,
      federalRegNumber: dto.federalRegNumber,
      clientEmail: dto.clientEmail.toLowerCase(),
      installDate,
      systemKind: resolvedKind,
      systemClassification: resolvedClassification,
      mainSystemCode,
      addonSystemCodes,
      status,
      comment: dto.comment,
      addons: dto.addonIds
        ? {
            createMany: {
              data: dto.addonIds.map((addonId) => ({ addonId })),
              skipDuplicates: true,
            },
          }
        : undefined,
    };

    return this.prisma.request.create({
      data,
      include: {
        addons: true,
        bookings: true,
      },
    });
  }

  async findAll(
    current: AuthUser,
    params: { status?: RequestStatus; from?: string; to?: string },
  ) {
    const where: Prisma.RequestWhereInput = {};

    if (current.role === UserRole.MANAGER) {
      where.managerId = current.id;
    }
    if (current.role === UserRole.OPERATOR) {
      // оператору по умолчанию показываем только рабочие статусы
      where.status = {
        in: [
          RequestStatus.NEW,
          RequestStatus.SCHEDULED,
          RequestStatus.IN_PROGRESS,
        ],
      };
    }

    if (params.status) {
      where.status = params.status;
    }

    if (params.from || params.to) {
      where.installDate = {};
      if (params.from) {
        const from = new Date(params.from);
        if (!Number.isNaN(from.getTime())) {
          where.installDate.gte = from;
        }
      }
      if (params.to) {
        const to = new Date(params.to);
        if (!Number.isNaN(to.getTime())) {
          where.installDate.lte = to;
        }
      }
    }

    return this.prisma.request.findMany({
      where,
      orderBy: { installDate: 'asc' },
      include: {
        manager: true,
        operator: true,
        bookings: true,
        addons: {
          include: { addon: true },
        },
      },
    });
  }

  async findOne(current: AuthUser, id: string) {
    const req = await this.prisma.request.findUnique({
      where: { id },
      include: {
        manager: true,
        operator: true,
        bookings: {
          include: { distribution: true },
        },
        dinAssignments: {
          include: { distribution: true },
          orderBy: [{ kind: 'asc' }, { systemCode: 'asc' }],
        },
        addons: {
          include: { addon: true },
        },
      },
    });
    if (!req) {
      throw new NotFoundException('Request not found');
    }
    if (current.role === UserRole.MANAGER && req.managerId !== current.id) {
      throw new ForbiddenException();
    }
    return req;
  }

  async update(current: AuthUser, id: string, dto: UpdateRequestDto) {
    const existing = await this.prisma.request.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Request not found');
    }
    if (
      current.role === UserRole.MANAGER &&
      existing.managerId !== current.id
    ) {
      throw new ForbiddenException();
    }
    if (
      existing.status !== RequestStatus.NEW &&
      existing.status !== RequestStatus.SCHEDULED
    ) {
      throw new BadRequestException(
        'Request cannot be edited in current status',
      );
    }

    const data: Prisma.RequestUpdateInput = {};

    if (dto.orgName !== undefined) data.orgName = dto.orgName;
    if (dto.federalRegNumber !== undefined)
      data.federalRegNumber = dto.federalRegNumber;
    if (dto.clientEmail !== undefined)
      data.clientEmail = dto.clientEmail.toLowerCase();
    if (dto.installDate !== undefined) {
      const d = new Date(dto.installDate);
      if (Number.isNaN(d.getTime())) {
        throw new BadRequestException('Invalid installDate');
      }
      data.installDate = d;
    }
    if (dto.systemKind !== undefined) data.systemKind = dto.systemKind;
    if (dto.systemClassification !== undefined) {
      data.systemClassification = dto.systemClassification;
    }
    if (dto.comment !== undefined) data.comment = dto.comment;

    // переустановка допов, если переданы
    if (dto.addonIds) {
      data.addons = {
        deleteMany: {},
        createMany: {
          data: dto.addonIds.map((addonId) => ({ addonId })),
          skipDuplicates: true,
        },
      };
    }

    return this.prisma.request.update({
      where: { id },
      data,
      include: {
        addons: true,
        bookings: true,
      },
    });
  }

  async assign(current: AuthUser, id: string, dto: AssignRequestDto) {
    if (current.role !== UserRole.OPERATOR && current.role !== UserRole.ADMIN) {
      throw new ForbiddenException();
    }

    const request = await this.prisma.request.findUnique({
      where: { id },
      include: { bookings: true },
    });
    if (!request) {
      throw new NotFoundException('Request not found');
    }
    if (
      request.status !== RequestStatus.NEW &&
      request.status !== RequestStatus.SCHEDULED &&
      request.status !== RequestStatus.IN_PROGRESS
    ) {
      throw new BadRequestException(
        'Request cannot be assigned in current status',
      );
    }

    const startAt = request.installDate;
    const endAt = new Date(startAt.getTime() + 4 * 24 * 60 * 60 * 1000);

    const dists = await this.prisma.distribution.findMany({
      where: {
        id: { in: dto.distributionIds },
        isActive: true,
      },
    });
    if (dists.length !== dto.distributionIds.length) {
      throw new BadRequestException(
        'Some distributions are invalid or inactive',
      );
    }

    // проверка пересечений
    for (const distId of dto.distributionIds) {
      const overlapping = await this.prisma.distributionBooking.findFirst({
        where: {
          distributionId: distId,
          status: BookingStatus.ACTIVE,
          startAt: { lt: endAt },
          endAt: { gt: startAt },
        },
      });
      if (overlapping) {
        throw new BadRequestException(
          'Distribution is already booked for this period',
        );
      }
    }

    return this.prisma.$transaction(async (tx) => {
      if (dto.addonIds && dto.addonIds.length) {
        const addons = await tx.addon.findMany({
          where: { id: { in: dto.addonIds }, isActive: true },
          select: { id: true },
        });
        if (addons.length !== dto.addonIds.length) {
          throw new BadRequestException('Some addons are invalid or inactive');
        }
      }

      // создаём бронирования
      await tx.distributionBooking.createMany({
        data: dto.distributionIds.map((distributionId) => ({
          distributionId,
          requestId: id,
          startAt,
          endAt,
          status: BookingStatus.ACTIVE,
        })),
      });

      // обновляем допы, если переданы
      if (dto.addonIds) {
        await tx.requestAddon.deleteMany({ where: { requestId: id } });
        await tx.requestAddon.createMany({
          data: dto.addonIds.map((addonId) => ({ addonId, requestId: id })),
          skipDuplicates: true,
        });
      }

      const updated = await tx.request.update({
        where: { id },
        data: {
          operatorId: current.id,
          status: RequestStatus.IN_PROGRESS,
        },
        include: {
          bookings: {
            include: { distribution: true },
          },
          addons: {
            include: { addon: true },
          },
        },
      });

      return updated;
    });
  }

  async assignBySystems(
    current: AuthUser,
    id: string,
    dto: AssignBySystemsDto,
  ) {
    if (current.role !== UserRole.OPERATOR && current.role !== UserRole.ADMIN) {
      throw new ForbiddenException();
    }

    const request = await this.prisma.request.findUnique({
      where: { id },
      include: { bookings: true },
    });
    if (!request) {
      throw new NotFoundException('Request not found');
    }
    if (
      request.status !== RequestStatus.NEW &&
      request.status !== RequestStatus.SCHEDULED &&
      request.status !== RequestStatus.IN_PROGRESS
    ) {
      throw new BadRequestException(
        'Request cannot be assigned in current status',
      );
    }

    const mainSystem = await this.prisma.mainSystem.findUnique({
      where: { code: dto.mainSystemCode },
    });
    if (!mainSystem || !mainSystem.isActive) {
      throw new BadRequestException('Unknown or inactive mainSystemCode');
    }

    const addonCodes = (dto.addonSystemCodes ?? [])
      .map((c) => c.trim())
      .filter(Boolean);
    const uniqueAddonCodes = Array.from(new Set(addonCodes));
    if (uniqueAddonCodes.length !== addonCodes.length) {
      throw new BadRequestException(
        'Duplicate addonSystemCodes are not allowed',
      );
    }

    const startAt = request.installDate;
    const endAt = new Date(startAt.getTime() + 4 * 24 * 60 * 60 * 1000);

    // 1) pick 1 free MAIN DIN
    const freeMain = await this.prisma.distribution.findFirst({
      where: {
        type: 'MAIN',
        isActive: true,
        bookings: {
          none: {
            status: BookingStatus.ACTIVE,
            startAt: { lt: endAt },
            endAt: { gt: startAt },
          },
        },
      },
      orderBy: { code: 'asc' },
    });
    if (!freeMain) {
      throw new BadRequestException(
        'No free MAIN distribution for this period',
      );
    }

    // 2) resolve addon systems to groups, count needed per group
    const addonSystems = uniqueAddonCodes.length
      ? await this.prisma.addonSystem.findMany({
          where: { code: { in: uniqueAddonCodes }, isActive: true },
          select: { code: true, groupId: true },
        })
      : [];

    if (addonSystems.length !== uniqueAddonCodes.length) {
      throw new BadRequestException(
        'Some addonSystemCodes are unknown or inactive',
      );
    }

    const groupNeeds = new Map<string, number>();
    for (const a of addonSystems) {
      groupNeeds.set(a.groupId, (groupNeeds.get(a.groupId) ?? 0) + 1);
    }

    const groupAllocations = new Map<string, { id: string; code: bigint }[]>();
    for (const [groupId, need] of groupNeeds.entries()) {
      const free = await this.prisma.distribution.findMany({
        where: {
          type: 'ADDON',
          isActive: true,
          addonGroupId: groupId,
          bookings: {
            none: {
              status: BookingStatus.ACTIVE,
              startAt: { lt: endAt },
              endAt: { gt: startAt },
            },
          },
        },
        orderBy: { code: 'asc' },
        take: need,
      });
      if (free.length < need) {
        throw new BadRequestException(
          `Not enough free ADDON distributions in group ${groupId}`,
        );
      }
      groupAllocations.set(
        groupId,
        free.map((d) => ({ id: d.id, code: d.code })),
      );
    }

    // 3) map addon codes -> chosen din (stable order = request order)
    const addonCodeToDin: Array<{
      addonSystemCode: string;
      distributionId: string;
      dinCode: bigint;
    }> = [];
    const groupQueues = new Map<string, { id: string; code: bigint }[]>();
    for (const [gid, list] of groupAllocations.entries()) {
      groupQueues.set(gid, [...list]);
    }
    for (const code of uniqueAddonCodes) {
      const sys = addonSystems.find((s) => s.code === code)!;
      const q = groupQueues.get(sys.groupId)!;
      const chosen = q.shift();
      if (!chosen) {
        throw new BadRequestException('Internal allocation error');
      }
      addonCodeToDin.push({
        addonSystemCode: code,
        distributionId: chosen.id,
        dinCode: chosen.code,
      });
    }

    const distributionIds = [
      freeMain.id,
      ...addonCodeToDin.map((x) => x.distributionId),
    ];

    return this.prisma.$transaction(async (tx) => {
      // create bookings
      await tx.distributionBooking.createMany({
        data: distributionIds.map((distributionId) => ({
          distributionId,
          requestId: id,
          startAt,
          endAt,
          status: BookingStatus.ACTIVE,
        })),
      });

      // persist mapping systemCode -> distributionId (for clear UI like "IPNK77728")
      await tx.requestDinAssignment.deleteMany({ where: { requestId: id } });
      await tx.requestDinAssignment.createMany({
        data: [
          {
            requestId: id,
            kind: RequestDinKind.MAIN,
            systemCode: mainSystem.code,
            distributionId: freeMain.id,
          },
          ...addonCodeToDin.map((x) => ({
            requestId: id,
            kind: RequestDinKind.ADDON,
            systemCode: x.addonSystemCode,
            distributionId: x.distributionId,
          })),
        ],
      });

      const updated = await tx.request.update({
        where: { id },
        data: {
          operatorId: current.id,
          status: RequestStatus.IN_PROGRESS,
          mainSystemCode: mainSystem.code,
          addonSystemCodes: uniqueAddonCodes,
          // also keep legacy enums consistent for display
          systemKind: isSystemKind(mainSystem.systemKind)
            ? mainSystem.systemKind
            : request.systemKind,
          systemClassification: isSystemClassification(
            mainSystem.classification,
          )
            ? mainSystem.classification
            : request.systemClassification,
        },
        include: {
          bookings: { include: { distribution: true } },
          addons: { include: { addon: true } },
        },
      });

      return {
        request: updated,
        main: {
          mainSystemCode: mainSystem.code,
          dinCode: freeMain.code.toString(),
          fileName: `${mainSystem.code}${freeMain.code.toString()}`,
        },
        addons: addonCodeToDin.map((x) => ({
          addonSystemCode: x.addonSystemCode,
          dinCode: x.dinCode.toString(),
          fileName: `${x.addonSystemCode}${x.dinCode.toString()}`,
        })),
      };
    });
  }

  async complete(current: AuthUser, id: string) {
    if (current.role !== UserRole.OPERATOR && current.role !== UserRole.ADMIN) {
      throw new ForbiddenException();
    }

    const existing = await this.prisma.request.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Request not found');
    }
    if (existing.status !== RequestStatus.IN_PROGRESS) {
      throw new BadRequestException('Request is not in progress');
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.distributionBooking.updateMany({
        where: {
          requestId: id,
          status: BookingStatus.ACTIVE,
        },
        data: { status: BookingStatus.COMPLETED },
      });

      return tx.request.update({
        where: { id },
        data: {
          status: RequestStatus.DONE,
          operatorId: existing.operatorId ?? current.id,
        },
        include: {
          bookings: { include: { distribution: true } },
          addons: { include: { addon: true } },
        },
      });
    });
  }

  async getStatistics(
    current: AuthUser,
    params: StatisticsQueryDto,
  ): Promise<ManagerStatistics> {
    if (
      current.role !== UserRole.MANAGER &&
      current.role !== UserRole.ADMIN
    ) {
      throw new ForbiddenException();
    }

    const to = params.to ? new Date(params.to) : new Date();
    const from = params.from ? new Date(params.from) : new Date(to);
    if (!params.from) {
      from.setFullYear(from.getFullYear() - 1);
    }
    if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) {
      throw new BadRequestException('Invalid date range');
    }
    from.setHours(0, 0, 0, 0);
    to.setHours(23, 59, 59, 999);

    const where: Prisma.RequestWhereInput = {
      installDate: { gte: from, lte: to },
    };
    if (current.role === UserRole.MANAGER) {
      where.managerId = current.id;
    }

    const requests = await this.prisma.request.findMany({
      where,
      orderBy: { installDate: 'asc' },
    });

    const mainCodes = [
      ...new Set(
        requests
          .map((r) => r.mainSystemCode)
          .filter((c): c is string => Boolean(c)),
      ),
    ];
    const mainSystems =
      mainCodes.length > 0
        ? await this.prisma.mainSystem.findMany({
            where: { code: { in: mainCodes } },
          })
        : [];
    const mainByCode = new Map(mainSystems.map((m) => [m.code, m]));

    const enriched = requests.map((r) => ({
      ...r,
      mainSystem: r.mainSystemCode
        ? (mainByCode.get(r.mainSystemCode) ?? null)
        : null,
    }));

    return buildManagerStatistics(enriched, { from, to });
  }
}
