import { Drawer, Descriptions, Tag, Typography, Space } from 'antd';
import dayjs from 'dayjs';
import type { ReactNode } from 'react';
import type { RequestStatus, SystemClassification, SystemKind } from '../../api/types';
import { systemCodeRu, systemCodeEn, systemDisplay } from '../../utils/systemNaming';

export type RequestDetails = {
  id: string;
  orgName: string;
  federalRegNumber: string;
  clientEmail: string;
  installDate: string;
  systemKind: SystemKind;
  systemClassification: SystemClassification;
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
  return (
    <Drawer
      width={780}
      open={open}
      onClose={onClose}
      title={r ? `Заявка: ${r.orgName}` : 'Заявка'}
      extra={extra}
    >
      {!r ? null : (
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <Descriptions bordered size="middle" column={2}>
            <Descriptions.Item label="Статус" span={2}>
              <Tag color={statusLabel[r.status].color}>
                {statusLabel[r.status].text}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Организация">{r.orgName}</Descriptions.Item>
            <Descriptions.Item label="Фед. рег. номер">
              {r.federalRegNumber}
            </Descriptions.Item>
            <Descriptions.Item label="Email клиента">{r.clientEmail}</Descriptions.Item>
            <Descriptions.Item label="Дата установки">
              {dayjs(r.installDate).format('DD.MM.YYYY')}
            </Descriptions.Item>
            <Descriptions.Item label="Система" span={2}>
              <Typography.Text strong>
                {systemCodeRu(r.systemKind, r.systemClassification)}
              </Typography.Text>
              <Typography.Text type="secondary">
                {' '}
                / {systemCodeEn(r.systemKind, r.systemClassification)}
              </Typography.Text>
              <div>
                <Typography.Text type="secondary">
                  {systemDisplay(r.systemKind, r.systemClassification)}
                </Typography.Text>
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="Менеджер">
              {r.manager ? `${r.manager.fullName} (${r.manager.email})` : '—'}
            </Descriptions.Item>
            <Descriptions.Item label="Оператор">
              {r.operator ? `${r.operator.fullName} (${r.operator.email})` : '—'}
            </Descriptions.Item>
            <Descriptions.Item label="Комментарий" span={2}>
              {r.comment ? r.comment : '—'}
            </Descriptions.Item>
          </Descriptions>

          <div>
            <Typography.Title level={5} style={{ marginTop: 0 }}>
              Дистрибутивы (основной и допы)
            </Typography.Title>
            {r.dinAssignments && r.dinAssignments.length ? (
              <Space wrap>
                {r.dinAssignments.map((a) => (
                  <Tag
                    key={a.id}
                    color={a.kind === 'ADDON' ? 'purple' : 'geekblue'}
                  >
                    {a.kind === 'ADDON' ? 'Доп' : 'Осн'} {a.systemCode}
                    {a.distribution?.code ?? '—'}
                  </Tag>
                ))}
              </Space>
            ) : r.bookings && r.bookings.length ? (
              <Space wrap>
                {r.bookings.map((b) => (
                  <Tag
                    key={b.id}
                    color={b.distribution?.type === 'ADDON' ? 'purple' : 'geekblue'}
                  >
                    {b.distribution?.type === 'ADDON' ? 'Доп' : 'Осн'} №
                    {b.distribution?.code ?? '—'} до{' '}
                    {dayjs(b.endAt).format('DD.MM.YYYY')}
                  </Tag>
                ))}
              </Space>
            ) : (
              <Typography.Text type="secondary">Пока не назначены</Typography.Text>
            )}
          </div>

          <div>
            <Typography.Title level={5} style={{ marginTop: 0 }}>
              Допы
            </Typography.Title>
            {r.addons && r.addons.length ? (
              <Space wrap>
                {r.addons
                  .map((a) => a.addon?.title)
                  .filter((t): t is string => Boolean(t))
                  .map((t) => (
                    <Tag key={t} color="purple">
                      {t}
                    </Tag>
                  ))}
              </Space>
            ) : (
              <Typography.Text type="secondary">Не выбраны</Typography.Text>
            )}
          </div>
        </Space>
      )}
    </Drawer>
  );
}

