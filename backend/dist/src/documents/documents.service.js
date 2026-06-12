"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocumentsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const client_1 = require("@prisma/client");
const fs = __importStar(require("node:fs"));
const path = __importStar(require("node:path"));
const pizzip_1 = __importDefault(require("pizzip"));
const docxtemplater_1 = __importDefault(require("docxtemplater"));
const prisma_service_1 = require("../prisma/prisma.service");
const docx_builder_1 = require("./docx-builder");
const system_naming_1 = require("./system-naming");
const STATUS_RU = {
    NEW: 'Новая',
    SCHEDULED: 'Запланирована',
    IN_PROGRESS: 'В работе',
    DONE: 'Завершена',
    CANCELLED: 'Отменена',
};
function formatDateRu(d) {
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}.${mm}.${yyyy}`;
}
function safeFilename(orgName, installDate) {
    const withoutControls = Array.from(orgName)
        .map((ch) => (ch.charCodeAt(0) < 32 ? '_' : ch))
        .join('');
    const filenameSafeOrg = withoutControls.replace(/[<>:"/\\|?*]/g, '_');
    return `zayavka_${filenameSafeOrg}_${formatDateRu(installDate)}.docx`;
}
let DocumentsService = class DocumentsService {
    prisma;
    config;
    constructor(prisma, config) {
        this.prisma = prisma;
        this.config = config;
    }
    resolveTemplatePath() {
        const configured = this.config.get('DOCX_TEMPLATE_PATH', {
            infer: true,
        });
        const templatePath = configured ?? path.resolve(process.cwd(), 'templates', 'request.docx');
        return fs.existsSync(templatePath) ? templatePath : null;
    }
    async loadRequestForDoc(requestId) {
        const req = await this.prisma.request.findUnique({
            where: { id: requestId },
            include: {
                manager: true,
                operator: true,
                bookings: {
                    include: { distribution: true },
                    orderBy: { endAt: 'asc' },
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
        return req;
    }
    buildDocxData(req) {
        const dinLines = req.dinAssignments.length > 0
            ? req.dinAssignments.map((a) => {
                const prefix = a.kind === 'ADDON' ? 'Доп' : 'Осн';
                const din = a.distribution?.code?.toString() ?? '—';
                return `${prefix} ${a.systemCode}${din}`;
            })
            : req.bookings.map((b) => {
                const prefix = b.distribution?.type === 'ADDON' ? 'Доп' : 'Осн';
                const din = b.distribution?.code?.toString() ?? '—';
                const until = formatDateRu(b.endAt);
                return `${prefix} №${din} до ${until}`;
            });
        const addonTitles = req.addons
            .map((ra) => ra.addon?.title)
            .filter((t) => Boolean(t));
        return {
            companyName: 'ООО "ИнформПравоПлюс"',
            statusText: STATUS_RU[req.status],
            orgName: req.orgName,
            federalRegNumber: req.federalRegNumber,
            clientEmail: req.clientEmail,
            installDate: formatDateRu(req.installDate),
            systemText: (0, system_naming_1.systemDisplay)(req.systemKind, req.systemClassification),
            mainSystemCode: req.mainSystemCode,
            addonSystemCodes: req.addonSystemCodes,
            managerText: req.manager
                ? `${req.manager.fullName} (${req.manager.email})`
                : '—',
            operatorText: req.operator
                ? `${req.operator.fullName} (${req.operator.email})`
                : '—',
            comment: req.comment?.trim() ? req.comment : '—',
            dinLines,
            addonTitles,
        };
    }
    renderFromTemplate(templatePath, data) {
        const content = fs.readFileSync(templatePath);
        const zip = new pizzip_1.default(content);
        const doc = new docxtemplater_1.default(zip, {
            paragraphLoop: true,
            linebreaks: true,
        });
        doc.render({
            companyName: data.companyName,
            statusText: data.statusText,
            orgName: data.orgName,
            federalRegNumber: data.federalRegNumber,
            clientEmail: data.clientEmail,
            installDate: data.installDate,
            systemText: data.systemText,
            mainSystemCode: data.mainSystemCode ?? '',
            addonSystemCodes: (data.addonSystemCodes ?? []).join(', '),
            managerText: data.managerText,
            operatorText: data.operatorText,
            comment: data.comment,
            distributionCodes: data.dinLines
                .map((l) => l.replace(/^(Осн|Доп)\s*/i, ''))
                .join(', '),
            dinLines: data.dinLines.join('\n'),
            addonTitles: data.addonTitles.join('; '),
            addons: data.addonTitles.map((title) => ({ title })),
            dinAssignments: data.dinLines.map((line) => ({ line })),
        });
        return doc.getZip().generate({ type: 'nodebuffer' });
    }
    async renderRequestDocx(current, requestId) {
        const req = await this.loadRequestForDoc(requestId);
        if (current.role === client_1.UserRole.MANAGER && req.managerId !== current.id) {
            throw new common_1.ForbiddenException();
        }
        const data = this.buildDocxData(req);
        const templatePath = this.resolveTemplatePath();
        const buffer = templatePath
            ? this.renderFromTemplate(templatePath, data)
            : (0, docx_builder_1.buildRequestDocxBuffer)(data);
        return {
            buffer,
            filename: safeFilename(req.orgName, req.installDate),
        };
    }
};
exports.DocumentsService = DocumentsService;
exports.DocumentsService = DocumentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        config_1.ConfigService])
], DocumentsService);
//# sourceMappingURL=documents.service.js.map