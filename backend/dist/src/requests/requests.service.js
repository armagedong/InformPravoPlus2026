"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RequestsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
const distributions_service_1 = require("../distributions/distributions.service");
const statistics_util_1 = require("./statistics.util");
function isSystemKind(value) {
    return (typeof value === 'string' &&
        Object.values(client_1.SystemKind).includes(value));
}
function isSystemClassification(value) {
    return (typeof value === 'string' &&
        Object.values(client_1.SystemClassification).includes(value));
}
let RequestsService = class RequestsService {
    prisma;
    distributions;
    constructor(prisma, distributions) {
        this.prisma = prisma;
        this.distributions = distributions;
    }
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
                        status: { in: [client_1.RequestStatus.NEW, client_1.RequestStatus.SCHEDULED] },
                        installDate: { lte: endOfToday },
                    },
                    {
                        status: client_1.RequestStatus.IN_PROGRESS,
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
    async create(manager, dto) {
        if (manager.role !== client_1.UserRole.MANAGER && manager.role !== client_1.UserRole.ADMIN) {
            throw new common_1.ForbiddenException();
        }
        const installDate = new Date(dto.installDate);
        if (Number.isNaN(installDate.getTime())) {
            throw new common_1.BadRequestException('Invalid installDate');
        }
        const now = new Date();
        const startOfToday = new Date(now);
        startOfToday.setHours(0, 0, 0, 0);
        const status = installDate.getTime() > startOfToday.getTime()
            ? client_1.RequestStatus.SCHEDULED
            : client_1.RequestStatus.NEW;
        const mainSystemCode = dto.mainSystemCode?.trim();
        if (!mainSystemCode) {
            throw new common_1.BadRequestException('mainSystemCode is required');
        }
        const addonSystemCodes = (dto.addonSystemCodes ?? [])
            .map((c) => c.trim())
            .filter(Boolean);
        const mainSystem = await this.prisma.mainSystem.findUnique({
            where: { code: mainSystemCode },
        });
        if (!mainSystem || !mainSystem.isActive) {
            throw new common_1.BadRequestException('Unknown or inactive mainSystemCode');
        }
        if (!mainSystem.systemKind || !mainSystem.classification) {
            throw new common_1.BadRequestException('Main system has no systemKind/classification configured');
        }
        const resolvedKind = mainSystem.systemKind;
        const resolvedClassification = mainSystem.classification;
        const data = {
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
    async findAll(current, params) {
        const where = {};
        if (current.role === client_1.UserRole.MANAGER) {
            where.managerId = current.id;
        }
        if (current.role === client_1.UserRole.OPERATOR) {
            where.status = {
                in: [
                    client_1.RequestStatus.NEW,
                    client_1.RequestStatus.SCHEDULED,
                    client_1.RequestStatus.IN_PROGRESS,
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
    async findOne(current, id) {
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
            throw new common_1.NotFoundException('Request not found');
        }
        if (current.role === client_1.UserRole.MANAGER && req.managerId !== current.id) {
            throw new common_1.ForbiddenException();
        }
        return req;
    }
    async update(current, id, dto) {
        const existing = await this.prisma.request.findUnique({ where: { id } });
        if (!existing) {
            throw new common_1.NotFoundException('Request not found');
        }
        if (current.role === client_1.UserRole.MANAGER &&
            existing.managerId !== current.id) {
            throw new common_1.ForbiddenException();
        }
        if (existing.status !== client_1.RequestStatus.NEW &&
            existing.status !== client_1.RequestStatus.SCHEDULED) {
            throw new common_1.BadRequestException('Request cannot be edited in current status');
        }
        const data = {};
        if (dto.orgName !== undefined)
            data.orgName = dto.orgName;
        if (dto.federalRegNumber !== undefined)
            data.federalRegNumber = dto.federalRegNumber;
        if (dto.clientEmail !== undefined)
            data.clientEmail = dto.clientEmail.toLowerCase();
        if (dto.installDate !== undefined) {
            const d = new Date(dto.installDate);
            if (Number.isNaN(d.getTime())) {
                throw new common_1.BadRequestException('Invalid installDate');
            }
            data.installDate = d;
        }
        if (dto.systemKind !== undefined)
            data.systemKind = dto.systemKind;
        if (dto.systemClassification !== undefined) {
            data.systemClassification = dto.systemClassification;
        }
        if (dto.comment !== undefined)
            data.comment = dto.comment;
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
    async assign(current, id, dto) {
        if (current.role !== client_1.UserRole.OPERATOR && current.role !== client_1.UserRole.ADMIN) {
            throw new common_1.ForbiddenException();
        }
        const request = await this.prisma.request.findUnique({
            where: { id },
            include: { bookings: true },
        });
        if (!request) {
            throw new common_1.NotFoundException('Request not found');
        }
        if (request.status !== client_1.RequestStatus.NEW &&
            request.status !== client_1.RequestStatus.SCHEDULED &&
            request.status !== client_1.RequestStatus.IN_PROGRESS) {
            throw new common_1.BadRequestException('Request cannot be assigned in current status');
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
            throw new common_1.BadRequestException('Some distributions are invalid or inactive');
        }
        for (const distId of dto.distributionIds) {
            const overlapping = await this.prisma.distributionBooking.findFirst({
                where: {
                    distributionId: distId,
                    status: client_1.BookingStatus.ACTIVE,
                    startAt: { lt: endAt },
                    endAt: { gt: startAt },
                },
            });
            if (overlapping) {
                throw new common_1.BadRequestException('Distribution is already booked for this period');
            }
        }
        return this.prisma.$transaction(async (tx) => {
            if (dto.addonIds && dto.addonIds.length) {
                const addons = await tx.addon.findMany({
                    where: { id: { in: dto.addonIds }, isActive: true },
                    select: { id: true },
                });
                if (addons.length !== dto.addonIds.length) {
                    throw new common_1.BadRequestException('Some addons are invalid or inactive');
                }
            }
            await tx.distributionBooking.createMany({
                data: dto.distributionIds.map((distributionId) => ({
                    distributionId,
                    requestId: id,
                    startAt,
                    endAt,
                    status: client_1.BookingStatus.ACTIVE,
                })),
            });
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
                    status: client_1.RequestStatus.IN_PROGRESS,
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
    async assignBySystems(current, id, dto) {
        if (current.role !== client_1.UserRole.OPERATOR && current.role !== client_1.UserRole.ADMIN) {
            throw new common_1.ForbiddenException();
        }
        const request = await this.prisma.request.findUnique({
            where: { id },
            include: { bookings: true },
        });
        if (!request) {
            throw new common_1.NotFoundException('Request not found');
        }
        if (request.status !== client_1.RequestStatus.NEW &&
            request.status !== client_1.RequestStatus.SCHEDULED &&
            request.status !== client_1.RequestStatus.IN_PROGRESS) {
            throw new common_1.BadRequestException('Request cannot be assigned in current status');
        }
        const mainSystem = await this.prisma.mainSystem.findUnique({
            where: { code: dto.mainSystemCode },
        });
        if (!mainSystem || !mainSystem.isActive) {
            throw new common_1.BadRequestException('Unknown or inactive mainSystemCode');
        }
        const addonCodes = (dto.addonSystemCodes ?? [])
            .map((c) => c.trim())
            .filter(Boolean);
        const uniqueAddonCodes = Array.from(new Set(addonCodes));
        if (uniqueAddonCodes.length !== addonCodes.length) {
            throw new common_1.BadRequestException('Duplicate addonSystemCodes are not allowed');
        }
        const startAt = request.installDate;
        const endAt = new Date(startAt.getTime() + 4 * 24 * 60 * 60 * 1000);
        const freeMain = await this.prisma.distribution.findFirst({
            where: {
                type: 'MAIN',
                isActive: true,
                bookings: {
                    none: {
                        status: client_1.BookingStatus.ACTIVE,
                        startAt: { lt: endAt },
                        endAt: { gt: startAt },
                    },
                },
            },
            orderBy: { code: 'asc' },
        });
        if (!freeMain) {
            throw new common_1.BadRequestException('No free MAIN distribution for this period');
        }
        const addonSystems = uniqueAddonCodes.length
            ? await this.prisma.addonSystem.findMany({
                where: { code: { in: uniqueAddonCodes }, isActive: true },
                select: { code: true, groupId: true },
            })
            : [];
        if (addonSystems.length !== uniqueAddonCodes.length) {
            throw new common_1.BadRequestException('Some addonSystemCodes are unknown or inactive');
        }
        const groupNeeds = new Map();
        for (const a of addonSystems) {
            groupNeeds.set(a.groupId, (groupNeeds.get(a.groupId) ?? 0) + 1);
        }
        const groupAllocations = new Map();
        for (const [groupId, need] of groupNeeds.entries()) {
            const free = await this.prisma.distribution.findMany({
                where: {
                    type: 'ADDON',
                    isActive: true,
                    addonGroupId: groupId,
                    bookings: {
                        none: {
                            status: client_1.BookingStatus.ACTIVE,
                            startAt: { lt: endAt },
                            endAt: { gt: startAt },
                        },
                    },
                },
                orderBy: { code: 'asc' },
                take: need,
            });
            if (free.length < need) {
                throw new common_1.BadRequestException(`Not enough free ADDON distributions in group ${groupId}`);
            }
            groupAllocations.set(groupId, free.map((d) => ({ id: d.id, code: d.code })));
        }
        const addonCodeToDin = [];
        const groupQueues = new Map();
        for (const [gid, list] of groupAllocations.entries()) {
            groupQueues.set(gid, [...list]);
        }
        for (const code of uniqueAddonCodes) {
            const sys = addonSystems.find((s) => s.code === code);
            const q = groupQueues.get(sys.groupId);
            const chosen = q.shift();
            if (!chosen) {
                throw new common_1.BadRequestException('Internal allocation error');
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
            await tx.distributionBooking.createMany({
                data: distributionIds.map((distributionId) => ({
                    distributionId,
                    requestId: id,
                    startAt,
                    endAt,
                    status: client_1.BookingStatus.ACTIVE,
                })),
            });
            await tx.requestDinAssignment.deleteMany({ where: { requestId: id } });
            await tx.requestDinAssignment.createMany({
                data: [
                    {
                        requestId: id,
                        kind: client_1.RequestDinKind.MAIN,
                        systemCode: mainSystem.code,
                        distributionId: freeMain.id,
                    },
                    ...addonCodeToDin.map((x) => ({
                        requestId: id,
                        kind: client_1.RequestDinKind.ADDON,
                        systemCode: x.addonSystemCode,
                        distributionId: x.distributionId,
                    })),
                ],
            });
            const updated = await tx.request.update({
                where: { id },
                data: {
                    operatorId: current.id,
                    status: client_1.RequestStatus.IN_PROGRESS,
                    mainSystemCode: mainSystem.code,
                    addonSystemCodes: uniqueAddonCodes,
                    systemKind: isSystemKind(mainSystem.systemKind)
                        ? mainSystem.systemKind
                        : request.systemKind,
                    systemClassification: isSystemClassification(mainSystem.classification)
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
    async complete(current, id) {
        if (current.role !== client_1.UserRole.OPERATOR && current.role !== client_1.UserRole.ADMIN) {
            throw new common_1.ForbiddenException();
        }
        const existing = await this.prisma.request.findUnique({ where: { id } });
        if (!existing) {
            throw new common_1.NotFoundException('Request not found');
        }
        if (existing.status !== client_1.RequestStatus.IN_PROGRESS) {
            throw new common_1.BadRequestException('Request is not in progress');
        }
        return this.prisma.$transaction(async (tx) => {
            await tx.distributionBooking.updateMany({
                where: {
                    requestId: id,
                    status: client_1.BookingStatus.ACTIVE,
                },
                data: { status: client_1.BookingStatus.COMPLETED },
            });
            return tx.request.update({
                where: { id },
                data: {
                    status: client_1.RequestStatus.DONE,
                    operatorId: existing.operatorId ?? current.id,
                },
                include: {
                    bookings: { include: { distribution: true } },
                    addons: { include: { addon: true } },
                },
            });
        });
    }
    async getStatistics(current, params) {
        if (current.role !== client_1.UserRole.MANAGER &&
            current.role !== client_1.UserRole.ADMIN) {
            throw new common_1.ForbiddenException();
        }
        const to = params.to ? new Date(params.to) : new Date();
        const from = params.from ? new Date(params.from) : new Date(to);
        if (!params.from) {
            from.setFullYear(from.getFullYear() - 1);
        }
        if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) {
            throw new common_1.BadRequestException('Invalid date range');
        }
        from.setHours(0, 0, 0, 0);
        to.setHours(23, 59, 59, 999);
        const where = {
            installDate: { gte: from, lte: to },
        };
        if (current.role === client_1.UserRole.MANAGER) {
            where.managerId = current.id;
        }
        const requests = await this.prisma.request.findMany({
            where,
            orderBy: { installDate: 'asc' },
        });
        const mainCodes = [
            ...new Set(requests
                .map((r) => r.mainSystemCode)
                .filter((c) => Boolean(c))),
        ];
        const mainSystems = mainCodes.length > 0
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
        return (0, statistics_util_1.buildManagerStatistics)(enriched, { from, to });
    }
};
exports.RequestsService = RequestsService;
exports.RequestsService = RequestsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        distributions_service_1.DistributionsService])
], RequestsService);
//# sourceMappingURL=requests.service.js.map