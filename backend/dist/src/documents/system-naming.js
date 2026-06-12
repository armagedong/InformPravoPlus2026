"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.systemCodeRu = systemCodeRu;
exports.systemCodeEn = systemCodeEn;
exports.systemDisplay = systemDisplay;
const KIND_RU = {
    BUHGALTER: 'Бухгалтер',
    YURIST: 'Юрист',
    BUDGET: 'Бюджетные организации',
    UNIVERSAL: 'Универсал',
    ZDRAVOHRANENIE: 'Здравоохранение',
};
const CLASS_RU = {
    OPTIMAL: 'Оптимальный',
    BAZOVYJ: 'Базовый',
    PROF_OPTIMAL: 'Проф. оптимальный',
};
const CLASS_LETTER_RU = {
    OPTIMAL: 'О',
    BAZOVYJ: 'Б',
    PROF_OPTIMAL: 'П',
};
const KIND_LETTER_RU = {
    BUHGALTER: 'Б',
    YURIST: 'Ю',
    UNIVERSAL: 'У',
    ZDRAVOHRANENIE: 'З',
};
const CLASS_LETTER_EN = {
    OPTIMAL: 'O',
    BAZOVYJ: 'B',
    PROF_OPTIMAL: 'P',
};
const KIND_LETTER_EN = {
    BUHGALTER: 'B',
    YURIST: 'J',
    UNIVERSAL: 'U',
    ZDRAVOHRANENIE: 'Z',
};
function systemCodeRu(kind, cls) {
    if (kind === 'BUDGET') {
        return `СБО${CLASS_LETTER_RU[cls]}`;
    }
    return `СК${KIND_LETTER_RU[kind]}${CLASS_LETTER_RU[cls]}`;
}
function systemCodeEn(kind, cls) {
    if (kind === 'BUDGET') {
        return `SBO${CLASS_LETTER_EN[cls]}`;
    }
    return `SK${KIND_LETTER_EN[kind]}${CLASS_LETTER_EN[cls]}`;
}
function systemDisplay(kind, cls) {
    return `${systemCodeRu(kind, cls)} / ${systemCodeEn(kind, cls)} — ${KIND_RU[kind]}, ${CLASS_RU[cls]}`;
}
//# sourceMappingURL=system-naming.js.map