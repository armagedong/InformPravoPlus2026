import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Button,
  Col,
  DatePicker,
  Empty,
  Row,
  Space,
  Statistic,
  message,
} from 'antd';
import { FileExcelOutlined, ReloadOutlined } from '@ant-design/icons';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  fetchManagerStatistics,
  type ManagerStatistics,
} from '../../api/statistics';
import { PageCard } from '../../components/ui/PageCard';
import { exportStatisticsToExcel } from '../../utils/exportStatisticsExcel';

const CHART_COLORS = [
  '#1d4ed8',
  '#2563eb',
  '#3b82f6',
  '#60a5fa',
  '#059669',
  '#d97706',
  '#7c3aed',
  '#dc2626',
  '#64748b',
];

const { RangePicker } = DatePicker;

export function ManagerStatisticsPage() {
  const [range, setRange] = useState<[Dayjs, Dayjs]>([
    dayjs().subtract(11, 'month').startOf('month'),
    dayjs().endOf('day'),
  ]);
  const [stats, setStats] = useState<ManagerStatistics | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchManagerStatistics({
        from: range[0].startOf('day').toISOString(),
        to: range[1].endOf('day').toISOString(),
      });
      setStats(data);
    } catch {
      message.error('Не удалось загрузить статистику');
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    void load();
  }, [load]);

  const pieKind = useMemo(
    () => stats?.bySystemKind.map((x) => ({ name: x.label, value: x.count })) ?? [],
    [stats],
  );

  const pieClass = useMemo(
    () =>
      stats?.byClassification.map((x) => ({ name: x.label, value: x.count })) ??
      [],
    [stats],
  );

  const barStatus = useMemo(
    () => stats?.byStatus.map((x) => ({ name: x.label, count: x.count })) ?? [],
    [stats],
  );

  const barMonth = useMemo(
    () => stats?.byMonth.map((x) => ({ name: x.label, count: x.count })) ?? [],
    [stats],
  );

  const barSystems = useMemo(
    () =>
      stats?.bySystemCode.slice(0, 12).map((x) => ({
        name: x.codeRu,
        count: x.count,
      })) ?? [],
    [stats],
  );

  const handleExport = () => {
    if (!stats) return;
    try {
      exportStatisticsToExcel(stats);
      message.success('Файл Excel сохранён');
    } catch {
      message.error('Не удалось сформировать Excel');
    }
  };

  const hasData = stats && stats.summary.total > 0;

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <PageCard
        title="Период и выгрузка"
        extra={
          <Space wrap>
            <RangePicker
              value={range}
              onChange={(v) => {
                if (v?.[0] && v[1]) setRange([v[0], v[1]]);
              }}
              format="DD.MM.YYYY"
              allowClear={false}
            />
            <Button
              icon={<ReloadOutlined />}
              loading={loading}
              onClick={() => void load()}
            >
              Обновить
            </Button>
            <Button
              type="primary"
              icon={<FileExcelOutlined />}
              disabled={!hasData}
              onClick={handleExport}
            >
              Excel
            </Button>
          </Space>
        }
      >
        {stats && (
          <Row gutter={[16, 16]}>
            <Col xs={12} sm={8} md={4}>
              <Statistic title="Всего" value={stats.summary.total} />
            </Col>
            <Col xs={12} sm={8} md={4}>
              <Statistic
                title="Завершено"
                value={stats.summary.completed}
                valueStyle={{ color: '#059669' }}
              />
            </Col>
            <Col xs={12} sm={8} md={4}>
              <Statistic title="В работе" value={stats.summary.inProgress} />
            </Col>
            <Col xs={12} sm={8} md={4}>
              <Statistic title="Запланировано" value={stats.summary.scheduled} />
            </Col>
            <Col xs={12} sm={8} md={4}>
              <Statistic title="Новые" value={stats.summary.newCount} />
            </Col>
            <Col xs={12} sm={8} md={4}>
              <Statistic title="Отменено" value={stats.summary.cancelled} />
            </Col>
          </Row>
        )}
      </PageCard>

      {!loading && !hasData ? (
        <PageCard>
          <Empty description="За выбранный период заявок нет" />
        </PageCard>
      ) : (
        <Row gutter={[16, 16]}>
          <Col xs={24} lg={12}>
            <PageCard title="По типу системы" loading={loading}>
              {pieKind.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={pieKind}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={95}
                      label={({ name, percent }) =>
                        `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                      }
                    >
                      {pieKind.map((_, i) => (
                        <Cell
                          key={i}
                          fill={CHART_COLORS[i % CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
              )}
            </PageCard>
          </Col>

          <Col xs={24} lg={12}>
            <PageCard title="По классификации" loading={loading}>
              {pieClass.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={pieClass}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={95}
                      label
                    >
                      {pieClass.map((_, i) => (
                        <Cell
                          key={i}
                          fill={CHART_COLORS[(i + 2) % CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
              )}
            </PageCard>
          </Col>

          <Col xs={24} lg={12}>
            <PageCard title="По статусам заявок" loading={loading}>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={barStatus} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" name="Заявок" fill="#1d4ed8" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </PageCard>
          </Col>

          <Col xs={24} lg={12}>
            <PageCard title="По месяцам (дата установки)" loading={loading}>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={barMonth} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" name="Заявок" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </PageCard>
          </Col>

          <Col xs={24}>
            <PageCard
              title="Отпущенные системы (коды СК / СБО)"
              loading={loading}
            >
              {barSystems.length > 0 ? (
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart
                    data={barSystems}
                    layout="vertical"
                    margin={{ top: 8, right: 24, left: 8, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis type="number" allowDecimals={false} />
                    <YAxis type="category" dataKey="name" width={72} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="count" name="Заявок" fill="#3b82f6" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
              )}
            </PageCard>
          </Col>
        </Row>
      )}
    </Space>
  );
}
