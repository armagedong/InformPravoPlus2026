import { useEffect, useState } from 'react';
import {
  Card,
  Col,
  Row,
  Segmented,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
  Button,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import { Link } from 'react-router-dom';
import { ReloadOutlined } from '@ant-design/icons';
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
  const minutes = d.minutes();
  if (days > 0) return `${days} д. ${hours} ч.`;
  if (hours > 0) return `${hours} ч. ${minutes} мин.`;
  return `${minutes} мин.`;
}

export function AdminDashboardPage() {
  const [rows, setRows] = useState<DistributionStatusRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState<'ALL' | 'MAIN' | 'ADDON'>('ALL');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<DistributionStatusRow[]>('/distributions/status', {
        params: {
          type: type === 'ALL' ? undefined : type,
        },
      });
      setRows(data);
    } catch {
      message.error('Не удалось загрузить занятые дистрибутивы');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [type]);

  const occupiedCount = rows.filter((r) => Boolean(r.booking)).length;
  const totalCount = rows.length;
  const freeCount = totalCount - occupiedCount;

  const columns: ColumnsType<DistributionStatusRow> = [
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
      title: 'Система',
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
  ];

  return (
    <>
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={8}>
          <Card className="stat-card">
            <Space direction="vertical" size="small" style={{ width: '100%' }}>
              <Statistic title="Всего" value={totalCount} />
              <Row gutter={[12, 12]}>
                <Col span={12}>
                  <Statistic title="Свободно" value={freeCount} />
                </Col>
                <Col span={12}>
                  <Statistic title="Занято" value={occupiedCount} />
                </Col>
              </Row>
            </Space>
          </Card>
        </Col>
        <Col xs={24} lg={16}>
          <PageCard
            title="Инструменты администратора"
            extra={
              <Button icon={<ReloadOutlined />} onClick={() => void load()}>
                Обновить
              </Button>
            }
          >
            <Row gutter={[12, 12]}>
              <Col xs={24} md={12}>
                <Card size="small" title="Пользователи">
                  <Typography.Paragraph style={{ marginTop: 0 }}>
                    Создание пользователей и назначение ролей.
                  </Typography.Paragraph>
                  <Button type="primary">
                    <Link to="/admin/users">Открыть</Link>
                  </Button>
                </Card>
              </Col>
              <Col xs={24} md={12}>
                <Card size="small" title="Дистрибутивы (квота)">
                  <Typography.Paragraph style={{ marginTop: 0 }}>
                    Увеличение квоты дистрибутивов и управление списком.
                  </Typography.Paragraph>
                  <Button type="primary">
                    <Link to="/admin/distributions">Открыть</Link>
                  </Button>
                </Card>
              </Col>
              <Col xs={24} md={12}>
                <Card size="small" title="Допы (справочник)">
                  <Typography.Paragraph style={{ marginTop: 0 }}>
                    Управление списком допов.
                  </Typography.Paragraph>
                  <Button type="primary">
                    <Link to="/admin/addons">Открыть</Link>
                  </Button>
                </Card>
              </Col>
            </Row>
          </PageCard>
        </Col>
      </Row>

      <PageCard
        style={{ marginTop: 16 }}
        title={
          <Space align="center" style={{ width: '100%', justifyContent: 'space-between' }}>
            <span>Дистрибутивы (наглядно)</span>
            <Segmented
              value={type}
              onChange={(v) => setType(v as 'ALL' | 'MAIN' | 'ADDON')}
              options={[
                { label: 'Все', value: 'ALL' },
                { label: 'Основные', value: 'MAIN' },
                { label: 'Допы', value: 'ADDON' },
              ]}
            />
          </Space>
        }
      >
        <Table<DistributionStatusRow>
          rowKey={(r) => r.distribution.id}
          loading={loading}
          columns={columns}
          dataSource={rows}
          pagination={false}
        />
      </PageCard>
    </>
  );
}

