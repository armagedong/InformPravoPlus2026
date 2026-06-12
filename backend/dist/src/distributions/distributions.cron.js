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
var DistributionsCron_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DistributionsCron = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const distributions_service_1 = require("./distributions.service");
let DistributionsCron = DistributionsCron_1 = class DistributionsCron {
    dists;
    logger = new common_1.Logger(DistributionsCron_1.name);
    constructor(dists) {
        this.dists = dists;
    }
    async refreshExpired() {
        try {
            await this.dists.refreshExpiredBookings();
        }
        catch (e) {
            this.logger.error('Failed to refresh expired bookings', e);
        }
    }
};
exports.DistributionsCron = DistributionsCron;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_10_MINUTES),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], DistributionsCron.prototype, "refreshExpired", null);
exports.DistributionsCron = DistributionsCron = DistributionsCron_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [distributions_service_1.DistributionsService])
], DistributionsCron);
//# sourceMappingURL=distributions.cron.js.map