import { api } from './client';

export type CountItem = {
  key: string;
  label: string;
  count: number;
};

export type ManagerStatistics = {
  period: { from: string; to: string };
  summary: {
    total: number;
    completed: number;
    inProgress: number;
    scheduled: number;
    newCount: number;
    cancelled: number;
  };
  byStatus: CountItem[];
  bySystemKind: CountItem[];
  byClassification: CountItem[];
  bySystemCode: Array<{
    key: string;
    label: string;
    codeRu: string;
    codeEn: string;
    count: number;
  }>;
  byMainSystem: Array<{ code: string; title: string; count: number }>;
  byAddonSystem: CountItem[];
  byMonth: Array<{ month: string; label: string; count: number }>;
  rows: Array<{
    id: string;
    orgName: string;
    federalRegNumber: string;
    clientEmail: string;
    installDate: string;
    createdAt: string;
    status: string;
    statusLabel: string;
    systemKind: string;
    systemKindLabel: string;
    systemClassification: string;
    classificationLabel: string;
    codeRu: string;
    codeEn: string;
    mainSystemCode: string | null;
    addonSystemCodes: string[];
  }>;
};

export async function fetchManagerStatistics(params?: {
  from?: string;
  to?: string;
}): Promise<ManagerStatistics> {
  const { data } = await api.get<ManagerStatistics>('/requests/statistics', {
    params,
  });
  return data;
}
