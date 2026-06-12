import type { SystemClassification, SystemKind } from '../api/types';

const KIND_RU: Record<SystemKind, string> = {
  BUHGALTER: 'Бухгалтер',
  YURIST: 'Юрист',
  BUDGET: 'Бюджетные организации',
  UNIVERSAL: 'Универсал',
  ZDRAVOHRANENIE: 'Здравоохранение',
};

const CLASS_RU: Record<SystemClassification, string> = {
  OPTIMAL: 'Оптимальный',
  BAZOVYJ: 'Базовый',
  PROF_OPTIMAL: 'Проф. оптимальный',
};

// 1 буква типа системы
const CLASS_LETTER_RU: Record<SystemClassification, string> = {
  OPTIMAL: 'О',
  BAZOVYJ: 'Б',
  PROF_OPTIMAL: 'П',
};

// 1 буква системы (кроме BUDGET — отдельное правило)
const KIND_LETTER_RU: Record<Exclude<SystemKind, 'BUDGET'>, string> = {
  BUHGALTER: 'Б',
  YURIST: 'Ю',
  UNIVERSAL: 'У',
  ZDRAVOHRANENIE: 'З',
};

const CLASS_LETTER_EN: Record<SystemClassification, string> = {
  OPTIMAL: 'O',
  BAZOVYJ: 'B',
  PROF_OPTIMAL: 'P',
};

const KIND_LETTER_EN: Record<Exclude<SystemKind, 'BUDGET'>, string> = {
  BUHGALTER: 'B',
  YURIST: 'J',
  UNIVERSAL: 'U',
  ZDRAVOHRANENIE: 'Z',
};

export function systemCodeRu(kind: SystemKind, cls: SystemClassification): string {
  if (kind === 'BUDGET') {
    // Исключение: СБОО / СБОБ / СБОП
    return `СБО${CLASS_LETTER_RU[cls]}`;
  }
  return `СК${KIND_LETTER_RU[kind]}${CLASS_LETTER_RU[cls]}`;
}

export function systemCodeEn(kind: SystemKind, cls: SystemClassification): string {
  if (kind === 'BUDGET') {
    return `SBO${CLASS_LETTER_EN[cls]}`;
  }
  return `SK${KIND_LETTER_EN[kind]}${CLASS_LETTER_EN[cls]}`;
}

export function systemDisplay(kind: SystemKind, cls: SystemClassification): string {
  return `${systemCodeRu(kind, cls)} / ${systemCodeEn(kind, cls)} — ${KIND_RU[kind]}, ${CLASS_RU[cls]}`;
}

