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
exports.AddonsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let AddonsService = class AddonsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    listActive() {
        return this.prisma.addon.findMany({
            where: { isActive: true },
            orderBy: [{ title: 'asc' }],
        });
    }
    listAll() {
        return this.prisma.addon.findMany({
            orderBy: [{ isActive: 'desc' }, { title: 'asc' }],
        });
    }
    create(dto) {
        return this.prisma.addon.create({
            data: {
                code: dto.code.trim(),
                title: dto.title.trim(),
                description: dto.description?.trim() || null,
                requiresDistribution: !!dto.requiresDistribution,
                isActive: dto.isActive ?? true,
            },
        });
    }
    update(id, dto) {
        return this.prisma.addon.update({
            where: { id },
            data: dto,
        });
    }
    async delete(id) {
        const used = await this.prisma.requestAddon.count({
            where: { addonId: id },
        });
        if (used > 0) {
            throw new common_1.BadRequestException('Addon is used in requests and cannot be deleted');
        }
        return this.prisma.addon.delete({ where: { id } });
    }
};
exports.AddonsService = AddonsService;
exports.AddonsService = AddonsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AddonsService);
//# sourceMappingURL=addons.service.js.map