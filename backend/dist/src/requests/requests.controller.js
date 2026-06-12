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
exports.RequestsController = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const roles_decorator_1 = require("../auth/roles.decorator");
const roles_guard_1 = require("../auth/roles.guard");
const current_user_decorator_1 = require("../auth/current-user.decorator");
const requests_service_1 = require("./requests.service");
const create_request_dto_1 = require("./dto/create-request.dto");
const update_request_dto_1 = require("./dto/update-request.dto");
const assign_request_dto_1 = require("./dto/assign-request.dto");
const assign_by_systems_dto_1 = require("./dto/assign-by-systems.dto");
const statistics_query_dto_1 = require("./dto/statistics-query.dto");
let RequestsController = class RequestsController {
    requests;
    constructor(requests) {
        this.requests = requests;
    }
    inbox() {
        return this.requests.inboxForOperator();
    }
    create(user, dto) {
        return this.requests.create(user, dto);
    }
    findAll(user, status, from, to) {
        return this.requests.findAll(user, { status, from, to });
    }
    statistics(user, query) {
        return this.requests.getStatistics(user, query);
    }
    findOne(user, id) {
        return this.requests.findOne(user, id);
    }
    update(user, id, dto) {
        return this.requests.update(user, id, dto);
    }
    assign(user, id, dto) {
        return this.requests.assign(user, id, dto);
    }
    assignBySystems(user, id, dto) {
        return this.requests.assignBySystems(user, id, dto);
    }
    complete(user, id) {
        return this.requests.complete(user, id);
    }
};
exports.RequestsController = RequestsController;
__decorate([
    (0, common_1.Get)('inbox'),
    (0, roles_decorator_1.Roles)(client_1.UserRole.OPERATOR, client_1.UserRole.ADMIN),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], RequestsController.prototype, "inbox", null);
__decorate([
    (0, roles_decorator_1.Roles)(client_1.UserRole.MANAGER, client_1.UserRole.ADMIN),
    (0, common_1.Post)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_request_dto_1.CreateRequestDto]),
    __metadata("design:returntype", void 0)
], RequestsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('status')),
    __param(2, (0, common_1.Query)('from')),
    __param(3, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", void 0)
], RequestsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('statistics'),
    (0, roles_decorator_1.Roles)(client_1.UserRole.MANAGER, client_1.UserRole.ADMIN),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, statistics_query_dto_1.StatisticsQueryDto]),
    __metadata("design:returntype", void 0)
], RequestsController.prototype, "statistics", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], RequestsController.prototype, "findOne", null);
__decorate([
    (0, roles_decorator_1.Roles)(client_1.UserRole.MANAGER, client_1.UserRole.ADMIN),
    (0, common_1.Patch)(':id'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, update_request_dto_1.UpdateRequestDto]),
    __metadata("design:returntype", void 0)
], RequestsController.prototype, "update", null);
__decorate([
    (0, roles_decorator_1.Roles)(client_1.UserRole.OPERATOR, client_1.UserRole.ADMIN),
    (0, common_1.Post)(':id/assign'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, assign_request_dto_1.AssignRequestDto]),
    __metadata("design:returntype", void 0)
], RequestsController.prototype, "assign", null);
__decorate([
    (0, roles_decorator_1.Roles)(client_1.UserRole.OPERATOR, client_1.UserRole.ADMIN),
    (0, common_1.Post)(':id/assign-by-systems'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, assign_by_systems_dto_1.AssignBySystemsDto]),
    __metadata("design:returntype", void 0)
], RequestsController.prototype, "assignBySystems", null);
__decorate([
    (0, roles_decorator_1.Roles)(client_1.UserRole.OPERATOR, client_1.UserRole.ADMIN),
    (0, common_1.Post)(':id/complete'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], RequestsController.prototype, "complete", null);
exports.RequestsController = RequestsController = __decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, common_1.Controller)('requests'),
    __metadata("design:paramtypes", [requests_service_1.RequestsService])
], RequestsController);
//# sourceMappingURL=requests.controller.js.map