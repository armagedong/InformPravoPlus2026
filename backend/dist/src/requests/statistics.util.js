"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildManagerStatistics = buildManagerStatistics;
const client_1 = require("@prisma/client");
const system_naming_1 = require("../documents/system-naming");
const STATUS_LABELS = {
    NEW: 'Новая',
    SCHEDULED: 'Запланирована',
    IN_PROGRESS: 'В работе',
    DONE: 'Завершена',
    CANCELLED: 'Отменена',
};
const KIND_LABELS = {
    BUHGALTER: 'Бухгалтер',
    YURIST: 'Юрист',
    BUDGET: 'Бюджетные организации',
    UNIVERSAL: 'Универсал',
    ZDRAVOHRANENIE: 'Здравоохранение',
};
const CLASS_LABELS = {
    OPTIMAL: 'Оптимальный',
    BAZOVYJ: 'Базовый',
    PROF_OPTIMAL: 'Проф. оптимальный',
};
function bump(map, key, label) {
    const prev = map.get(key);
    if (prev) {
        prev.count += 1;
    }
    else {
        map.set(key, { key, label, count: 1 });
    }
}
function sortedCounts(map) {
    return [...map.values()].sort((a, b) => b.count - a.count);
}
function buildManagerStatistics(requests, period) {
    const byStatus = new Map();
    const bySystemKind = new Map();
    const byClassification = new Map();
    const bySystemCode = new Map();
    const byMainSystem = new Map();
    const byAddonSystem = new Map();
    const byMonth = new Map();
    let completed = 0;
    let inProgress = 0;
    let scheduled = 0;
    let newCount = 0;
    let cancelled = 0;
    const rows = [];
    for (const r of requests) {
        const codeRu = (0, system_naming_1.systemCodeRu)(r.systemKind, r.systemClassification);
        const codeEn = (0, system_naming_1.systemCodeEn)(r.systemKind, r.systemClassification);
        const codeKey = `${r.systemKind}:${r.systemClassification}`;
        bump(byStatus, r.status, STATUS_LABELS[r.status]);
        bump(bySystemKind, r.systemKind, KIND_LABELS[r.systemKind]);
        bump(byClassification, r.systemClassification, CLASS_LABELS[r.systemClassification]);
        const sc = bySystemCode.get(codeKey);
        if (sc) {
            sc.count += 1;
        }
        else {
            bySystemCode.set(codeKey, {
                key: codeKey,
                label: `${codeRu} / ${codeEn}`,
                codeRu,
                codeEn,
                count: 1,
            });
        }
        if (r.mainSystemCode) {
            const title = r.mainSystem?.title ?? r.mainSystemCode;
            const prev = byMainSystem.get(r.mainSystemCode);
            if (prev) {
                prev.count += 1;
            }
            else {
                byMainSystem.set(r.mainSystemCode, {
                    code: r.mainSystemCode,
                    title,
                    count: 1,
                });
            }
        }
        for (const code of r.addonSystemCodes) {
            bump(byAddonSystem, code, code);
        }
        const monthKey = r.installDate.toISOString().slice(0, 7);
        const [y, m] = monthKey.split('-');
        const monthLabel = `${m}.${y}`;
        const monthPrev = byMonth.get(monthKey);
        if (monthPrev) {
            monthPrev.count += 1;
        }
        else {
            byMonth.set(monthKey, { month: monthKey, label: monthLabel, count: 1 });
        }
        switch (r.status) {
            case client_1.RequestStatus.DONE:
                completed += 1;
                break;
            case client_1.RequestStatus.IN_PROGRESS:
                inProgress += 1;
                break;
            case client_1.RequestStatus.SCHEDULED:
                scheduled += 1;
                break;
            case client_1.RequestStatus.NEW:
                newCount += 1;
                break;
            case client_1.RequestStatus.CANCELLED:
                cancelled += 1;
                break;
        }
        rows.push({
            id: r.id,
            orgName: r.orgName,
            federalRegNumber: r.federalRegNumber,
            clientEmail: r.clientEmail,
            installDate: r.installDate.toISOString(),
            createdAt: r.createdAt.toISOString(),
            status: r.status,
            statusLabel: STATUS_LABELS[r.status],
            systemKind: r.systemKind,
            systemKindLabel: KIND_LABELS[r.systemKind],
            systemClassification: r.systemClassification,
            classificationLabel: CLASS_LABELS[r.systemClassification],
            codeRu,
            codeEn,
            mainSystemCode: r.mainSystemCode,
            addonSystemCodes: r.addonSystemCodes,
        });
    }
    return {
        period: {
            from: period.from.toISOString(),
            to: period.to.toISOString(),
        },
        summary: {
            total: requests.length,
            completed,
            inProgress,
            scheduled,
            newCount,
            cancelled,
        },
        byStatus: sortedCounts(byStatus),
        bySystemKind: sortedCounts(bySystemKind),
        byClassification: sortedCounts(byClassification),
        bySystemCode: [...bySystemCode.values()].sort((a, b) => b.count - a.count),
        byMainSystem: [...byMainSystem.values()].sort((a, b) => b.count - a.count),
        byAddonSystem: sortedCounts(byAddonSystem),
        byMonth: [...byMonth.values()].sort((a, b) => a.month.localeCompare(b.month)),
        rows,
    };
}
//# sourceMappingURL=statistics.util.js.map