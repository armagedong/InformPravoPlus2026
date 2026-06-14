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
exports.DistributionsController = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const roles_decorator_1 = require("../auth/roles.decorator");
const roles_guard_1 = require("../auth/roles.guard");
const common_2 = require("@nestjs/common");
const distributions_service_1 = require("./distributions.service");
const bulk_create_distributions_dto_1 = require("./dto/bulk-create-distributions.dto");
const create_distribution_dto_1 = require("./dto/create-distribution.dto");
const update_distribution_dto_1 = require("./dto/update-distribution.dto");
let DistributionsController = class DistributionsController {
    dists;
    constructor(dists) {
        this.dists = dists;
    }
    listAll() {
        return this.dists.listAll();
    }
    create(dto) {
        return this.dists.create(dto);
    }
    bulkCreate(dto) {
        return this.dists.bulkCreate(dto);
    }
    update(id, dto) {
        return this.dists.update(id, {
            ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
        });
    }
    delete(id) {
        return this.dists.delete(id);
    }
    getOccupied() {
        return this.dists.getOccupied();
    }
    getAvailable(start, end, type) {
        return this.dists.getAvailable({
            start,
            end,
            type,
        });
    }
    getStatus(at, type) {
        return this.dists.getStatusAt({ at, type });
    }
};
exports.DistributionsController = DistributionsController;
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], DistributionsController.prototype, "listAll", null);
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_distribution_dto_1.CreateDistributionDto]),
    __metadata("design:returntype", void 0)
], DistributionsController.prototype, "create", null);
__decorate([
    (0, common_1.Post)('bulk'),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [bulk_create_distributions_dto_1.BulkCreateDistributionsDto]),
    __metadata("design:returntype", void 0)
], DistributionsController.prototype, "bulkCreate", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_distribution_dto_1.UpdateDistributionDto]),
    __metadata("design:returntype", void 0)
], DistributionsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, roles_decorator_1.Roles)(client_1.UserRole.ADMIN),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DistributionsController.prototype, "delete", null);
__decorate([
    (0, common_1.Get)('occupied'),
    (0, roles_decorator_1.Roles)(client_1.UserRole.MANAGER, client_1.UserRole.OPERATOR, client_1.UserRole.ADMIN),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], DistributionsController.prototype, "getOccupied", null);
__decorate([
    (0, common_1.Get)('available'),
    (0, roles_decorator_1.Roles)(client_1.UserRole.MANAGER, client_1.UserRole.OPERATOR, client_1.UserRole.ADMIN),
    __param(0, (0, common_1.Query)('start')),
    __param(1, (0, common_1.Query)('end')),
    __param(2, (0, common_1.Query)('type')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], DistributionsController.prototype, "getAvailable", null);
__decorate([
    (0, common_1.Get)('status'),
    (0, roles_decorator_1.Roles)(client_1.UserRole.MANAGER, client_1.UserRole.OPERATOR, client_1.UserRole.ADMIN),
    __param(0, (0, common_1.Query)('at')),
    __param(1, (0, common_1.Query)('type')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], DistributionsController.prototype, "getStatus", null);
exports.DistributionsController = DistributionsController = __decorate([
    (0, common_2.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, common_1.Controller)('distributions'),
    __metadata("design:paramtypes", [distributions_service_1.DistributionsService])
], DistributionsController);
//# sourceMappingURL=distributions.controller.js.map