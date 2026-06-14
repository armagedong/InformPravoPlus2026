import { Drawer, Descriptions, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { useMemo } from 'react';
import type { ReactNode } from 'react';
import type { RequestStatus, SystemClassification, SystemKind } from '../../api/types';
import { systemCodeRu, systemCodeEn } from '../../utils/systemNaming';

export type RequestDetails = {
  id: string;
  orgName: string;
  federalRegNumber: string;
  clientEmail: string;
  installDate: string;
  systemKind: SystemKind;
  systemClassification: SystemClassification;
  mainSystemCode?: string | null;
  addonSystemCodes?: string[];
  status: RequestStatus;
  comment?: string | null;
  manager?: { fullName: string; email: string } | null;
  operator?: { fullName: string; email: string } | null;
  bookings?: Array<{
    id: string;
    startAt: string;
    endAt: string;
    distribution?: { code: number | string; type?: 'MAIN' | 'ADDON' } | null;
  }>;
  dinAssignments?: Array<{
    id: string;
    kind: 'MAIN' | 'ADDON';
    systemCode: string;
    distribution?: { code: number | string; type?: 'MAIN' | 'ADDON' } | null;
  }>;
  addons?: Array<{
    id: string;
    addon?: { id: string; title: string } | null;
  }>;
};

const statusLabel: Record<RequestStatus, { text: string; color: string }> = {
  NEW: { text: 'Новая', color: 'blue' },
  SCHEDULED: { text: 'Запланирована', color: 'blue' },
  IN_PROGRESS: { text: 'В работе', color: 'orange' },
  DONE: { text: 'Завершена', color: 'green' },
  CANCELLED: { text: 'Отменена', color: 'default' },
};

type DistributionRow = {
  key: string;
  role: string;
  systemCode: string;
  fileName: string;
  until?: string;
};

export function RequestDetailsDrawer({
  open,
  onClose,
  request,
  extra,
}: {
  open: boolean;
  onClose: () => void;
  request: RequestDetails | null;
  extra?: ReactNode;
}) {
  const r = request;

  const distributionRows = useMemo((): DistributionRow[] => {
    if (!r) return [];

    if (r.dinAssignments && r.dinAssignments.length > 0) {
      return r.dinAssignments.map((a) => {
        const din = a.distribution?.code ?? '—';
        return {
          key: a.id,
          role: a.kind === 'MAIN' ? 'Основной' : 'Дополнительный',
          systemCode: a.systemCode,
          fileName: `${a.systemCode}${din}`,
          until: undefined,
        };
      });
    }

    if (r.bookings && r.bookings.length > 0) {
      return r.bookings.map((b) => ({
        key: b.id,
        role: b.distribution?.type === 'ADDON' ? 'Дополнительный' : 'Основной',
        systemCode: '—',
        fileName: `№${b.distribution?.code ?? '—'}`,
        until: dayjs(b.endAt).format('DD.MM.YYYY'),
      }));
    }

    return [];
  }, [r]);

  const columns: ColumnsType<DistributionRow> = [
    {
      title: 'Тип',
      dataIndex: 'role',
      width: 130,
      render: (role: string) => (
        <Tag color={role === 'Основной' ? 'blue' : 'purple'}>{role}</Tag>
      ),
    },
    {
      title: 'Система',
      dataIndex: 'systemCode',
      width: 100,
    },
    {
      title: 'Файл / DIN',
      dataIndex: 'fileName',
      render: (v: string) => <Typography.Text strong>{v}</Typography.Text>,
    },
    {
      title: 'Освобождение',
      dataIndex: 'until',
      width: 120,
      render: (v?: string) => v ?? '—',
    },
  ];

  return (
    <Drawer
      width={720}
      open={open}
      onClose={onClose}
      title={r ? r.orgName : 'Заявка'}
      extra={extra}
      className="request-drawer"
    >
      {!r ? null : (
        <>
          <Descriptions bordered size="small" column={1} className="request-drawer__desc">
            <Descriptions.Item label="Статус">
              <Tag color={statusLabel[r.status].color}>{statusLabel[r.status].text}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Организация">{r.orgName}</Descriptions.Item>
            <Descriptions.Item label="Фед. рег. номер">{r.federalRegNumber}</Descriptions.Item>
            <Descriptions.Item label="Email">{r.clientEmail}</Descriptions.Item>
            <Descriptions.Item label="Дата установки">
              {dayjs(r.installDate).format('DD.MM.YYYY')}
            </Descriptions.Item>
            <Descriptions.Item label="Основная система">
              {r.mainSystemCode ? (
                <Typography.Text strong>{r.mainSystemCode}</Typography.Text>
              ) : (
                <>
                  {systemCodeRu(r.systemKind, r.systemClassification)} /{' '}
                  {systemCodeEn(r.systemKind, r.systemClassification)}
                </>
              )}
            </Descriptions.Item>
            {r.addonSystemCodes && r.addonSystemCodes.length > 0 && (
              <Descriptions.Item label="Запрошенные допы">
                {r.addonSystemCodes.join(', ')}
              </Descriptions.Item>
            )}
            <Descriptions.Item label="Менеджер">
              {r.manager ? r.manager.fullName : '—'}
            </Descriptions.Item>
            <Descriptions.Item label="Оператор">
              {r.operator ? r.operator.fullName : '—'}
            </Descriptions.Item>
            {r.comment ? (
              <Descriptions.Item label="Комментарий">{r.comment}</Descriptions.Item>
            ) : null}
          </Descriptions>

          <Typography.Title level={5} className="request-drawer__section-title">
            Дистрибутивы
          </Typography.Title>
          {distributionRows.length > 0 ? (
            <Table
              size="small"
              pagination={false}
              columns={columns}
              dataSource={distributionRows}
              className="request-drawer__table"
            />
          ) : (
            <Typography.Text type="secondary">Ещё не назначены</Typography.Text>
          )}
        </>
      )}
    </Drawer>
  );
}
