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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReferenceController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const roles_guard_1 = require("../auth/roles.guard");
const roles_decorator_1 = require("../auth/roles.decorator");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
let ReferenceController = class ReferenceController {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    mainSystems() {
        return this.prisma.mainSystem.findMany({
            where: { isActive: true },
            orderBy: { code: 'asc' },
        });
    }
    addonGroups() {
        return this.prisma.addonGroup.findMany({
            orderBy: { code: 'asc' },
        });
    }
    addonSystems(groupId) {
        return this.prisma.addonSystem.findMany({
            where: {
                isActive: true,
                ...(groupId ? { groupId } : {}),
            },
            orderBy: { code: 'asc' },
        });
    }
};
exports.ReferenceController = ReferenceController;
__decorate([
    (0, common_1.Get)('main-systems'),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.MANAGER, client_1.UserRole.OPERATOR),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ReferenceController.prototype, "mainSystems", null);
__decorate([
    (0, common_1.Get)('addon-groups'),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.MANAGER, client_1.UserRole.OPERATOR),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ReferenceController.prototype, "addonGroups", null);
__decorate([
    (0, common_1.Get)('addon-systems'),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN, client_1.UserRole.MANAGER, client_1.UserRole.OPERATOR),
    __param(0, (0, common_1.Query)('groupId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ReferenceController.prototype, "addonSystems", null);
exports.ReferenceController = ReferenceController = __decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, common_1.Controller)('reference'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReferenceController);
//# sourceMappingURL=reference.controller.js.map