import {
  RequestStatus,
  SystemClassification,
  SystemKind,
  type Request,
} from '@prisma/client';
import {
  systemCodeEn,
  systemCodeRu,
} from '../documents/system-naming';
import type { CountItem, ManagerStatistics } from './statistics.types';

const STATUS_LABELS: Record<RequestStatus, string> = {
  NEW: 'Новая',
  SCHEDULED: 'Запланирована',
  IN_PROGRESS: 'В работе',
  DONE: 'Завершена',
  CANCELLED: 'Отменена',
};

const KIND_LABELS: Record<SystemKind, string> = {
  BUHGALTER: 'Бухгалтер',
  YURIST: 'Юрист',
  BUDGET: 'Бюджетные организации',
  UNIVERSAL: 'Универсал',
  ZDRAVOHRANENIE: 'Здравоохранение',
};

const CLASS_LABELS: Record<SystemClassification, string> = {
  OPTIMAL: 'Оптимальный',
  BAZOVYJ: 'Базовый',
  PROF_OPTIMAL: 'Проф. оптимальный',
};

function bump(map: Map<string, CountItem>, key: string, label: string) {
  const prev = map.get(key);
  if (prev) {
    prev.count += 1;
  } else {
    map.set(key, { key, label, count: 1 });
  }
}

function sortedCounts(map: Map<string, CountItem>): CountItem[] {
  return [...map.values()].sort((a, b) => b.count - a.count);
}

type RequestRow = Request & {
  mainSystem?: { code: string; title: string } | null;
};

export function buildManagerStatistics(
  requests: RequestRow[],
  period: { from: Date; to: Date },
): ManagerStatistics {
  const byStatus = new Map<string, CountItem>();
  const bySystemKind = new Map<string, CountItem>();
  const byClassification = new Map<string, CountItem>();
  const bySystemCode = new Map<
    string,
    { key: string; label: string; codeRu: string; codeEn: string; count: number }
  >();
  const byMainSystem = new Map<string, { code: string; title: string; count: number }>();
  const byAddonSystem = new Map<string, CountItem>();
  const byMonth = new Map<string, { month: string; label: string; count: number }>();

  let completed = 0;
  let inProgress = 0;
  let scheduled = 0;
  let newCount = 0;
  let cancelled = 0;

  const rows: ManagerStatistics['rows'] = [];

  for (const r of requests) {
    const codeRu = systemCodeRu(r.systemKind, r.systemClassification);
    const codeEn = systemCodeEn(r.systemKind, r.systemClassification);
    const codeKey = `${r.systemKind}:${r.systemClassification}`;

    bump(byStatus, r.status, STATUS_LABELS[r.status]);
    bump(bySystemKind, r.systemKind, KIND_LABELS[r.systemKind]);
    bump(
      byClassification,
      r.systemClassification,
      CLASS_LABELS[r.systemClassification],
    );

    const sc = bySystemCode.get(codeKey);
    if (sc) {
      sc.count += 1;
    } else {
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
      } else {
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
    } else {
      byMonth.set(monthKey, { month: monthKey, label: monthLabel, count: 1 });
    }

    switch (r.status) {
      case RequestStatus.DONE:
        completed += 1;
        break;
      case RequestStatus.IN_PROGRESS:
        inProgress += 1;
        break;
      case RequestStatus.SCHEDULED:
        scheduled += 1;
        break;
      case RequestStatus.NEW:
        newCount += 1;
        break;
      case RequestStatus.CANCELLED:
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
