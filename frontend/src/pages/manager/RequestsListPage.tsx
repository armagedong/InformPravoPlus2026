import { useEffect, useState } from 'react';
import { Button, Table, Tag, Space, message } from 'antd';
import { DownloadOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import type { RequestItem, RequestStatus } from '../../api/types';
import { systemCodeRu, systemCodeEn } from '../../utils/systemNaming';
import {
  RequestDetailsDrawer,
  type RequestDetails,
} from '../../components/requests/RequestDetailsDrawer';
import {
  downloadRequestDocx,
  errorMessageFromAxios,
} from '../../api/downloadRequestDoc';
import { PageCard } from '../../components/ui/PageCard';

const statusLabels: Record<RequestStatus, string> = {
  NEW: 'Новая',
  SCHEDULED: 'Запланирована',
  IN_PROGRESS: 'В работе',
  DONE: 'Завершена',
  CANCELLED: 'Отменена',
};

export function RequestsListPage() {
  const [items, setItems] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [details, setDetails] = useState<RequestDetails | null>(null);
  const [downloading, setDownloading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<RequestItem[]>('/requests');
      setItems(data);
    } catch {
      message.error('Не удалось загрузить заявки');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const openDetails = async (id: string) => {
    setDrawerOpen(true);
    setDrawerLoading(true);
    try {
      const { data } = await api.get<RequestDetails>(`/requests/${id}`);
      setDetails(data);
    } catch {
      message.error('Не удалось загрузить заявку');
      setDrawerOpen(false);
    } finally {
      setDrawerLoading(false);
    }
  };

  const downloadDocx = async (req: RequestDetails) => {
    setDownloading(true);
    try {
      await downloadRequestDocx(req.id, req.orgName);
      message.success('Документ Word скачан');
    } catch (e: unknown) {
      message.error(await errorMessageFromAxios(e));
    } finally {
      setDownloading(false);
    }
  };

  const columns: ColumnsType<RequestItem> = [
    {
      title: 'Организация',
      dataIndex: 'orgName',
      key: 'orgName',
    },
    {
      title: 'Дата установки',
      dataIndex: 'installDate',
      key: 'installDate',
      render: (value: string) => dayjs(value).format('DD.MM.YYYY'),
    },
    {
      title: 'Система',
      key: 'system',
      render: (_, r) =>
        `${systemCodeRu(r.systemKind, r.systemClassification)} / ${systemCodeEn(
          r.systemKind,
          r.systemClassification,
        )}`,
    },
    {
      title: 'Статус',
      dataIndex: 'status',
      key: 'status',
      render: (status: RequestStatus) => {
        const color =
          status === 'DONE'
            ? 'green'
            : status === 'CANCELLED'
            ? 'default'
            : 'blue';
        return <Tag color={color}>{statusLabels[status]}</Tag>;
      },
    },
    {
      title: 'Действия',
      key: 'actions',
      render: (_, r) => (
        <Button size="small" onClick={() => void openDetails(r.id)}>
          Открыть
        </Button>
      ),
    },
  ];

  return (
    <>
      <PageCard
        title="Список заявок"
        extra={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={() => void load()}>
              Обновить
            </Button>
            <Button type="primary" icon={<PlusOutlined />}>
              <Link to="/manager/requests/new">Новая заявка</Link>
            </Button>
          </Space>
        }
      >
        <Table<RequestItem>
          rowKey="id"
          dataSource={items}
          columns={columns}
          loading={loading}
        />
      </PageCard>

      <RequestDetailsDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        request={drawerLoading ? null : details}
        extra={
          details ? (
            <Button
              size="small"
              icon={<DownloadOutlined />}
              loading={downloading}
              onClick={() => void downloadDocx(details)}
            >
              Скачать Word
            </Button>
          ) : null
        }
      />
    </>
  );
}

