import { BadRequestException, Injectable } from '@nestjs/common';
import {
  BookingStatus,
  DistributionType,
  Prisma,
  RequestStatus,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

type WithBigintCode = { code: bigint };
type WithNumberCode<T extends WithBigintCode> = Omit<T, 'code'> & {
  code: number;
};

function distToJson<T extends WithBigintCode>(d: T): WithNumberCode<T> {
  const { code, ...rest } = d;
  return { ...rest, code: Number(code) };
}

@Injectable()
export class DistributionsService {
  constructor(private readonly prisma: PrismaService) {}

  async listAll() {
    const rows = await this.prisma.distribution.findMany({
      orderBy: { code: 'asc' },
    });
    return rows.map(distToJson);
  }

  async create(input: {
    code: string;
    type: DistributionType;
    isActive?: boolean;
  }) {
    const code = BigInt(input.code);
    try {
      const row = await this.prisma.distribution.create({
        data: {
          code,
          type: input.type,
          isActive: input.isActive ?? true,
        },
      });
      return distToJson(row);
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      ) {
        throw new BadRequestException('Distribution with this number already exists');
      }
      throw e;
    }
  }

  async bulkCreate(input: {
    fromCode: string;
    toCode: string;
    type: DistributionType;
    isActive: boolean;
  }) {
    const fromCode = BigInt(input.fromCode);
    const toCode = BigInt(input.toCode);

    if (toCode < fromCode) {
      throw new BadRequestException('toCode must be >= fromCode');
    }
    const count = toCode - fromCode + 1n;
    if (count > 5000n) {
      throw new BadRequestException('Too many distributions at once');
    }
    const data: Prisma.DistributionCreateManyInput[] = [];
    for (let code = fromCode; code <= toCode; code += 1n) {
      data.push({
        code,
        type: input.type,
        systemKind: null,
        classification: null,
        isActive: input.isActive,
      });
    }
    const result = await this.prisma.distribution.createMany({
      data,
      skipDuplicates: true,
    });
    return { created: result.count };
  }

  async update(id: string, data: Prisma.DistributionUpdateInput) {
    const row = await this.prisma.distribution.update({ where: { id }, data });
    return distToJson(row);
  }

  async delete(id: string) {
    const anyBookings = await this.prisma.distributionBooking.count({
      where: { distributionId: id },
    });
    if (anyBookings > 0) {
      throw new BadRequestException(
        'Distribution has bookings and cannot be deleted',
      );
    }
    return this.prisma.distribution.delete({ where: { id } });
  }

  async refreshExpiredBookings() {
    const now = new Date();
    await this.prisma.distributionBooking.updateMany({
      where: {
        status: BookingStatus.ACTIVE,
        endAt: { lt: now },
      },
      data: { status: BookingStatus.COMPLETED },
    });

    // Заявки «в работе» без активных броней — период DIN истёк, завершаем автоматически.
    const inProgress = await this.prisma.request.findMany({
      where: { status: RequestStatus.IN_PROGRESS },
      select: { id: true },
    });
    if (inProgress.length === 0) return;

    const activeByRequest = await this.prisma.distributionBooking.groupBy({
      by: ['requestId'],
      where: {
        requestId: { in: inProgress.map((r) => r.id) },
        status: BookingStatus.ACTIVE,
      },
      _count: { _all: true },
    });
    const hasActive = new Set(activeByRequest.map((g) => g.requestId));
    const toComplete = inProgress
      .filter((r) => !hasActive.has(r.id))
      .map((r) => r.id);

    if (toComplete.length > 0) {
      await this.prisma.request.updateMany({
        where: { id: { in: toComplete } },
        data: { status: RequestStatus.DONE },
      });
    }
  }

  async getOccupied() {
    await this.refreshExpiredBookings();
    const now = new Date();
    const rows = await this.prisma.distributionBooking.findMany({
      where: {
        status: BookingStatus.ACTIVE,
        endAt: { gt: now },
      },
      include: {
        distribution: true,
        request: {
          select: {
            id: true,
            orgName: true,
            installDate: true,
            systemKind: true,
            systemClassification: true,
          },
        },
      },
      orderBy: { endAt: 'asc' },
    });
    return rows.map((b) => ({
      ...b,
      distribution: distToJson(b.distribution),
    }));
  }

  async getStatusAt(params: { at?: string; type?: DistributionType }) {
    await this.refreshExpiredBookings();

    const at = params.at ? new Date(params.at) : new Date();
    if (Number.isNaN(at.getTime())) {
      throw new BadRequestException('Invalid "at" date');
    }

    const whereDist: Prisma.DistributionWhereInput = { isActive: true };
    if (params.type) whereDist.type = params.type;

    const [dists, bookings] = await this.prisma.$transaction([
      this.prisma.distribution.findMany({
        where: whereDist,
        orderBy: { code: 'asc' },
      }),
      this.prisma.distributionBooking.findMany({
        where: {
          status: BookingStatus.ACTIVE,
          startAt: { lte: at },
          endAt: { gt: at },
          ...(params.type
            ? {
                distribution: {
                  type: params.type,
                },
              }
            : {}),
        },
        include: {
          distribution: true,
          request: {
            select: {
              id: true,
              orgName: true,
              installDate: true,
              systemKind: true,
              systemClassification: true,
              status: true,
            },
          },
        },
        orderBy: { endAt: 'asc' },
      }),
    ]);

    const bookingByDistId = new Map(
      bookings.map((b) => [
        b.distributionId,
        { ...b, distribution: distToJson(b.distribution) },
      ]),
    );

    return dists.map((d) => {
      const dist = distToJson(d);
      const booking = bookingByDistId.get(d.id) ?? null;
      return {
        distribution: dist,
        booking,
      };
    });
  }

  async getAvailable(params: {
    start: string;
    end: string;
    type?: DistributionType;
  }) {
    await this.refreshExpiredBookings();

    const start = new Date(params.start);
    const end = new Date(params.end);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      throw new Error('Invalid date range');
    }

    const whereDist: Prisma.DistributionWhereInput = { isActive: true };
    if (params.type) whereDist.type = params.type;

    const dists = await this.prisma.distribution.findMany({
      where: whereDist,
      include: {
        bookings: {
          where: {
            status: BookingStatus.ACTIVE,
            startAt: { lt: end },
            endAt: { gt: start },
          },
        },
      },
      orderBy: { code: 'asc' },
    });

    // фильтруем только те, у кого нет пересекающихся активных бронирований
    return dists.filter((d) => d.bookings.length === 0).map(distToJson);
  }
}
