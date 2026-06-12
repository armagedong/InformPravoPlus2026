"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DistributionsModule = void 0;
const common_1 = require("@nestjs/common");
const distributions_service_1 = require("./distributions.service");
const distributions_controller_1 = require("./distributions.controller");
const distributions_cron_1 = require("./distributions.cron");
let DistributionsModule = class DistributionsModule {
};
exports.DistributionsModule = DistributionsModule;
exports.DistributionsModule = DistributionsModule = __decorate([
    (0, common_1.Module)({
        controllers: [distributions_controller_1.DistributionsController],
        providers: [distributions_service_1.DistributionsService, distributions_cron_1.DistributionsCron],
        exports: [distributions_service_1.DistributionsService],
    })
], DistributionsModule);
//# sourceMappingURL=distributions.module.js.map