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
exports.DistributionsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
function distToJson(d) {
    const { code, ...rest } = d;
    return { ...rest, code: Number(code) };
}
let DistributionsService = class DistributionsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async listAll() {
        const rows = await this.prisma.distribution.findMany({
            orderBy: { code: 'asc' },
        });
        return rows.map(distToJson);
    }
    async create(input) {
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
        }
        catch (e) {
            if (e instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                e.code === 'P2002') {
                throw new common_1.BadRequestException('Distribution with this number already exists');
            }
            throw e;
        }
    }
    async bulkCreate(input) {
        const fromCode = BigInt(input.fromCode);
        const toCode = BigInt(input.toCode);
        if (toCode < fromCode) {
            throw new common_1.BadRequestException('toCode must be >= fromCode');
        }
        const count = toCode - fromCode + 1n;
        if (count > 5000n) {
            throw new common_1.BadRequestException('Too many distributions at once');
        }
        const data = [];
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
    async update(id, data) {
        const row = await this.prisma.distribution.update({ where: { id }, data });
        return distToJson(row);
    }
    async delete(id) {
        const anyBookings = await this.prisma.distributionBooking.count({
            where: { distributionId: id },
        });
        if (anyBookings > 0) {
            throw new common_1.BadRequestException('Distribution has bookings and cannot be deleted');
        }
        return this.prisma.distribution.delete({ where: { id } });
    }
    async refreshExpiredBookings() {
        const now = new Date();
        await this.prisma.distributionBooking.updateMany({
            where: {
                status: client_1.BookingStatus.ACTIVE,
                endAt: { lt: now },
            },
            data: { status: client_1.BookingStatus.COMPLETED },
        });
        const inProgress = await this.prisma.request.findMany({
            where: { status: client_1.RequestStatus.IN_PROGRESS },
            select: { id: true },
        });
        if (inProgress.length === 0)
            return;
        const activeByRequest = await this.prisma.distributionBooking.groupBy({
            by: ['requestId'],
            where: {
                requestId: { in: inProgress.map((r) => r.id) },
                status: client_1.BookingStatus.ACTIVE,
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
                data: { status: client_1.RequestStatus.DONE },
            });
        }
    }
    async getOccupied() {
        await this.refreshExpiredBookings();
        const now = new Date();
        const rows = await this.prisma.distributionBooking.findMany({
            where: {
                status: client_1.BookingStatus.ACTIVE,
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
    async getStatusAt(params) {
        await this.refreshExpiredBookings();
        const at = params.at ? new Date(params.at) : new Date();
        if (Number.isNaN(at.getTime())) {
            throw new common_1.BadRequestException('Invalid "at" date');
        }
        const whereDist = { isActive: true };
        if (params.type)
            whereDist.type = params.type;
        const [dists, bookings] = await this.prisma.$transaction([
            this.prisma.distribution.findMany({
                where: whereDist,
                orderBy: { code: 'asc' },
            }),
            this.prisma.distributionBooking.findMany({
                where: {
                    status: client_1.BookingStatus.ACTIVE,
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
        const bookingByDistId = new Map(bookings.map((b) => [
            b.distributionId,
            { ...b, distribution: distToJson(b.distribution) },
        ]));
        return dists.map((d) => {
            const dist = distToJson(d);
            const booking = bookingByDistId.get(d.id) ?? null;
            return {
                distribution: dist,
                booking,
            };
        });
    }
    async getAvailable(params) {
        await this.refreshExpiredBookings();
        const start = new Date(params.start);
        const end = new Date(params.end);
        if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
            throw new Error('Invalid date range');
        }
        const whereDist = { isActive: true };
        if (params.type)
            whereDist.type = params.type;
        const dists = await this.prisma.distribution.findMany({
            where: whereDist,
            include: {
                bookings: {
                    where: {
                        status: client_1.BookingStatus.ACTIVE,
                        startAt: { lt: end },
                        endAt: { gt: start },
                    },
                },
            },
            orderBy: { code: 'asc' },
        });
        return dists.filter((d) => d.bookings.length === 0).map(distToJson);
    }
};
exports.DistributionsService = DistributionsService;
exports.DistributionsService = DistributionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DistributionsService);
//# sourceMappingURL=distributions.service.js.map