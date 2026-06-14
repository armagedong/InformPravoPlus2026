import { useEffect, useMemo, useState } from 'react';
import { Button, Col, Row, Space, Statistic, Table, Tag, Typography, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { Link } from 'react-router-dom';
import {
  CalendarOutlined,
  CheckCircleOutlined,
  DatabaseOutlined,
  ReloadOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { api } from '../../api/client';
import type { DistributionStatusRow, RequestStatus } from '../../api/types';
import { PageCard } from '../../components/ui/PageCard';

type InboxRow = {
  id: string;
  orgName: string;
  installDate: string;
  status: RequestStatus;
};

const statusLabels: Record<RequestStatus, string> = {
  NEW: 'Новая',
  SCHEDULED: 'Запланирована',
  IN_PROGRESS: 'В работе',
  DONE: 'Завершена',
  CANCELLED: 'Отменена',
};

export function OperatorDashboardPage() {
  const [inbox, setInbox] = useState<InboxRow[]>([]);
  const [dists, setDists] = useState<DistributionStatusRow[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [inboxRes, distRes] = await Promise.all([
        api.get<InboxRow[]>('/requests/inbox'),
        api.get<DistributionStatusRow[]>('/distributions/status'),
      ]);
      setInbox(inboxRes.data);
      setDists(distRes.data);
    } catch {
      message.error('Не удалось загрузить данные');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const stats = useMemo(() => {
    const today = dayjs().format('YYYY-MM-DD');
    const todayCount = inbox.filter(
      (r) => dayjs(r.installDate).format('YYYY-MM-DD') === today,
    ).length;
    const inProgress = inbox.filter((r) => r.status === 'IN_PROGRESS').length;
    const pending = inbox.filter(
      (r) => r.status === 'NEW' || r.status === 'SCHEDULED',
    ).length;
    const occupied = dists.filter((d) => d.booking).length;
    const free = dists.length - occupied;
    return { todayCount, inProgress, pending, occupied, free, total: dists.length };
  }, [inbox, dists]);

  const upcoming = useMemo(
    () =>
      [...inbox]
        .sort((a, b) => dayjs(a.installDate).valueOf() - dayjs(b.installDate).valueOf())
        .slice(0, 8),
    [inbox],
  );

  const columns: ColumnsType<InboxRow> = [
    { title: 'Организация', dataIndex: 'orgName', key: 'orgName' },
    {
      title: 'Установка',
      dataIndex: 'installDate',
      key: 'installDate',
      width: 120,
      render: (v: string) => dayjs(v).format('DD.MM.YYYY'),
    },
    {
      title: 'Статус',
      dataIndex: 'status',
      key: 'status',
      width: 130,
      render: (s: RequestStatus) => {
        const color =
          s === 'IN_PROGRESS' ? 'orange' : s === 'DONE' ? 'green' : 'blue';
        return <Tag color={color}>{statusLabels[s]}</Tag>;
      },
    },
  ];

  return (
    <>
      <Row gutter={[16, 16]}>
        <Col xs={12} sm={8} lg={4}>
          <PageCard className="stat-card" loading={loading}>
            <Statistic title="На сегодня" value={stats.todayCount} prefix={<CalendarOutlined />} />
          </PageCard>
        </Col>
        <Col xs={12} sm={8} lg={4}>
          <PageCard className="stat-card" loading={loading}>
            <Statistic title="Ожидают" value={stats.pending} valueStyle={{ color: '#1d4ed8' }} />
          </PageCard>
        </Col>
        <Col xs={12} sm={8} lg={4}>
          <PageCard className="stat-card" loading={loading}>
            <Statistic
              title="В работе"
              value={stats.inProgress}
              prefix={<SyncOutlined />}
              valueStyle={{ color: '#d97706' }}
            />
          </PageCard>
        </Col>
        <Col xs={12} sm={8} lg={4}>
          <PageCard className="stat-card" loading={loading}>
            <Statistic title="DIN занято" value={stats.occupied} valueStyle={{ color: '#dc2626' }} />
          </PageCard>
        </Col>
        <Col xs={12} sm={8} lg={4}>
          <PageCard className="stat-card" loading={loading}>
            <Statistic title="DIN свободно" value={stats.free} valueStyle={{ color: '#059669' }} />
          </PageCard>
        </Col>
        <Col xs={12} sm={8} lg={4}>
          <PageCard className="stat-card" loading={loading}>
            <Statistic title="Всего DIN" value={stats.total} prefix={<DatabaseOutlined />} />
          </PageCard>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={10}>
          <PageCard
            title="Быстрые действия"
            extra={
              <Button icon={<ReloadOutlined />} onClick={() => void load()} loading={loading}>
                Обновить
              </Button>
            }
          >
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              <Button type="primary" size="large" block icon={<CalendarOutlined />}>
                <Link to="/operator/today">Очередь заявок</Link>
              </Button>
              <Typography.Paragraph type="secondary" style={{ marginBottom: 0 }}>
                Назначайте дистрибутивы и завершайте заявки после установки.
              </Typography.Paragraph>
            </Space>
          </PageCard>
        </Col>
        <Col xs={24} lg={14}>
          <PageCard title="Ближайшие заявки">
            <Table
              size="small"
              rowKey="id"
              loading={loading}
              columns={columns}
              dataSource={upcoming}
              pagination={false}
              locale={{ emptyText: 'Нет заявок в очереди' }}
            />
            <div style={{ marginTop: 12, textAlign: 'right' }}>
              <Button type="link" icon={<CheckCircleOutlined />}>
                <Link to="/operator/today">Открыть всю очередь</Link>
              </Button>
            </div>
          </PageCard>
        </Col>
      </Row>
    </>
  );
}
