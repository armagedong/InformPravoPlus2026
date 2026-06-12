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
exports.BulkCreateDistributionsDto = void 0;
const client_1 = require("@prisma/client");
const class_validator_1 = require("class-validator");
class BulkCreateDistributionsDto {
    fromCode;
    toCode;
    type;
    isActive;
}
exports.BulkCreateDistributionsDto = BulkCreateDistributionsDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^\d+$/),
    __metadata("design:type", String)
], BulkCreateDistributionsDto.prototype, "fromCode", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^\d+$/),
    __metadata("design:type", String)
], BulkCreateDistributionsDto.prototype, "toCode", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(client_1.DistributionType),
    __metadata("design:type", String)
], BulkCreateDistributionsDto.prototype, "type", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], BulkCreateDistributionsDto.prototype, "isActive", void 0);
//# sourceMappingURL=bulk-create-distributions.dto.js.map