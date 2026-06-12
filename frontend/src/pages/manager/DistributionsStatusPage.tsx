import { useEffect, useMemo, useState } from 'react';
import { Segmented, Space, Table, Tag, Typography, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import { api } from '../../api/client';
import type { DistributionStatusRow } from '../../api/types';
import { PageCard } from '../../components/ui/PageCard';

dayjs.extend(duration);

function formatRemaining(endAt: string): string {
  const end = dayjs(endAt);
  const diffMs = end.diff(dayjs());
  if (diffMs <= 0) return 'свободен';
  const d = dayjs.duration(diffMs);
  const days = Math.floor(d.asDays());
  const hours = d.hours();
  const minutes = d.minutes();
  if (days > 0) return `${days} д. ${hours} ч.`;
  if (hours > 0) return `${hours} ч. ${minutes} мин.`;
  return `${minutes} мин.`;
}

export function DistributionsStatusPage() {
  const [data, setData] = useState<DistributionStatusRow[]>([]);
  const [type, setType] = useState<'ALL' | 'MAIN' | 'ADDON'>('ALL');

  const load = async () => {
    try {
      const resp = await api.get<DistributionStatusRow[]>('/distributions/status', {
        params: {
          type: type === 'ALL' ? undefined : type,
        },
      });
      setData(resp.data);
    } catch {
      message.error('Не удалось загрузить занятые дистрибутивы');
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    const id = setInterval(() => {
      void load();
    }, 30000);
    return () => clearInterval(id);
  }, [type]);

  const columns: ColumnsType<DistributionStatusRow> = useMemo(
    () => [
      {
        title: '№',
        key: 'code',
        render: (_, r) => (
          <Space>
            <Tag color={r.booking ? 'red' : 'green'}>
              {r.booking ? 'Занят' : 'Свободен'}
            </Tag>
            <Typography.Text strong>№{r.distribution.code}</Typography.Text>
          </Space>
        ),
      },
      {
        title: 'Тип',
        key: 'type',
        render: (_, r) => (
          <Tag color={r.distribution.type === 'MAIN' ? 'blue' : 'purple'}>
            {r.distribution.type === 'MAIN' ? 'Основной' : 'Доп'}
          </Tag>
        ),
      },
      {
        title: 'Система (если задана)',
        key: 'system',
        render: (_, r) =>
          r.distribution.systemKind
            ? `${r.distribution.systemKind} / ${r.distribution.classification}`
            : '—',
      },
      {
        title: 'Организация',
        key: 'orgName',
        render: (_, r) => r.booking?.request?.orgName ?? '—',
      },
      {
        title: 'Дата установки',
        key: 'installDate',
        render: (_, r) =>
          r.booking ? dayjs(r.booking.request.installDate).format('DD.MM.YYYY') : '—',
      },
      {
        title: 'Освободится',
        key: 'endAt',
        render: (_, r) => {
          const v = r.booking?.endAt;
          if (!v) return '—';
          return (
            <Typography.Text>
              {dayjs(v).format('DD.MM.YYYY HH:mm')} (
              <Typography.Text type="secondary">{formatRemaining(v)}</Typography.Text>
              )
            </Typography.Text>
          );
        },
      },
    ],
    [],
  );

  return (
    <PageCard
      title="Список номеров"
      extra={
        <Segmented
          value={type}
          onChange={(v) => setType(v as 'ALL' | 'MAIN' | 'ADDON')}
          options={[
            { label: 'Все', value: 'ALL' },
            { label: 'Основные', value: 'MAIN' },
            { label: 'Допы', value: 'ADDON' },
          ]}
        />
      }
    >
      <Table<DistributionStatusRow>
          rowKey={(r) => r.distribution.id}
        columns={columns}
        dataSource={data}
        pagination={false}
        locale={{
          emptyText: (
            <Tag color="green">Все дистрибутивы свободны на данный момент</Tag>
          ),
        }}
      />
    </PageCard>
  );
}

