import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Col,
  Row,
  Segmented,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import { Link } from 'react-router-dom';
import {
  AppstoreOutlined,
  DatabaseOutlined,
  ReloadOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { api } from '../../api/client';
import { PageCard } from '../../components/ui/PageCard';
import type { DistributionStatusRow } from '../../api/types';

dayjs.extend(duration);

function formatRemaining(endAt: string): string {
  const end = dayjs(endAt);
  const diffMs = end.diff(dayjs());
  if (diffMs <= 0) return 'свободен';
  const d = dayjs.duration(diffMs);
  const days = Math.floor(d.asDays());
  const hours = d.hours();
  if (days > 0) return `${days} д. ${hours} ч.`;
  if (hours > 0) return `${hours} ч. ${d.minutes()} мин.`;
  return `${d.minutes()} мин.`;
}

export function AdminDashboardPage() {
  const [rows, setRows] = useState<DistributionStatusRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState<'ALL' | 'MAIN' | 'ADDON'>('ALL');
  const [view, setView] = useState<'ALL' | 'BUSY'>('BUSY');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<DistributionStatusRow[]>('/distributions/status', {
        params: { type: type === 'ALL' ? undefined : type },
      });
      setRows(data);
    } catch {
      message.error('Не удалось загрузить данные');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [type]);

  const occupiedCount = rows.filter((r) => r.booking).length;
  const totalCount = rows.length;
  const freeCount = totalCount - occupiedCount;

  const tableRows = useMemo(
    () => (view === 'BUSY' ? rows.filter((r) => r.booking) : rows),
    [rows, view],
  );

  const columns: ColumnsType<DistributionStatusRow> = [
    {
      title: 'DIN',
      key: 'code',
      width: 120,
      render: (_, r) => (
        <Typography.Text strong>{r.distribution.code}</Typography.Text>
      ),
    },
    {
      title: 'Статус',
      key: 'status',
      width: 110,
      render: (_, r) => (
        <Tag color={r.booking ? 'red' : 'green'}>
          {r.booking ? 'Занят' : 'Свободен'}
        </Tag>
      ),
    },
    {
      title: 'Тип',
      key: 'type',
      width: 100,
      render: (_, r) => (
        <Tag color={r.distribution.type === 'MAIN' ? 'blue' : 'purple'}>
          {r.distribution.type === 'MAIN' ? 'Основной' : 'Доп'}
        </Tag>
      ),
    },
    {
      title: 'Организация',
      key: 'orgName',
      render: (_, r) => r.booking?.request?.orgName ?? '—',
    },
    {
      title: 'Освободится',
      key: 'endAt',
      width: 180,
      render: (_, r) => {
        const v = r.booking?.endAt;
        if (!v) return '—';
        return (
          <Space direction="vertical" size={0}>
            <Typography.Text>{dayjs(v).format('DD.MM.YYYY HH:mm')}</Typography.Text>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {formatRemaining(v)}
            </Typography.Text>
          </Space>
        );
      },
    },
  ];

  return (
    <>
      <Row gutter={[16, 16]}>
        <Col xs={8} md={6}>
          <PageCard className="stat-card" loading={loading}>
            <Statistic title="Всего DIN" value={totalCount} />
          </PageCard>
        </Col>
        <Col xs={8} md={6}>
          <PageCard className="stat-card" loading={loading}>
            <Statistic title="Свободно" value={freeCount} valueStyle={{ color: '#059669' }} />
          </PageCard>
        </Col>
        <Col xs={8} md={6}>
          <PageCard className="stat-card" loading={loading}>
            <Statistic title="Занято" value={occupiedCount} valueStyle={{ color: '#dc2626' }} />
          </PageCard>
        </Col>
        <Col xs={24} md={6}>
          <PageCard loading={loading}>
            <Space direction="vertical" style={{ width: '100%' }} size={8}>
              <Button block icon={<TeamOutlined />}>
                <Link to="/admin/users">Пользователи</Link>
              </Button>
              <Button block icon={<DatabaseOutlined />}>
                <Link to="/admin/distributions">Дистрибутивы</Link>
              </Button>
              <Button block icon={<AppstoreOutlined />}>
                <Link to="/admin/addons">Допы</Link>
              </Button>
            </Space>
          </PageCard>
        </Col>
      </Row>

      <PageCard
        style={{ marginTop: 16 }}
        title="Дистрибутивы"
        extra={
          <Space wrap>
            <Segmented
              value={view}
              onChange={(v) => setView(v as 'ALL' | 'BUSY')}
              options={[
                { label: 'Занятые', value: 'BUSY' },
                { label: 'Все', value: 'ALL' },
              ]}
            />
            <Segmented
              value={type}
              onChange={(v) => setType(v as 'ALL' | 'MAIN' | 'ADDON')}
              options={[
                { label: 'Все', value: 'ALL' },
                { label: 'Основные', value: 'MAIN' },
                { label: 'Допы', value: 'ADDON' },
              ]}
            />
            <Button icon={<ReloadOutlined />} onClick={() => void load()}>
              Обновить
            </Button>
          </Space>
        }
      >
        <Table<DistributionStatusRow>
          rowKey={(r) => r.distribution.id}
          loading={loading}
          columns={columns}
          dataSource={tableRows}
          pagination={{ pageSize: 15, hideOnSinglePage: true }}
          locale={{
            emptyText:
              view === 'BUSY'
                ? 'Сейчас все дистрибутивы свободны'
                : 'Нет дистрибутивов',
          }}
        />
      </PageCard>
    </>
  );
}
