import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Modal,
  Select,
  Space,
  Table,
  Tag,
  message,
  Typography,
} from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { api } from '../../api/client';
import type {
  RequestItem,
  RequestStatus,
  AddonGroup,
  AddonSystem,
  MainSystem,
} from '../../api/types';
import { systemCodeEn, systemCodeRu } from '../../utils/systemNaming';
import {
  RequestDetailsDrawer,
  type RequestDetails,
} from '../../components/requests/RequestDetailsDrawer';
import { PageCard } from '../../components/ui/PageCard';
import axios from 'axios';

type RequestRow = RequestItem;

const statusLabels: Record<RequestStatus, string> = {
  NEW: 'Новая',
  SCHEDULED: 'Запланирована',
  IN_PROGRESS: 'В работе',
  DONE: 'Завершена',
  CANCELLED: 'Отменена',
};

export function TodayRequestsPage() {
  const [requests, setRequests] = useState<RequestRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [details, setDetails] = useState<RequestDetails | null>(null);

  const [assigning, setAssigning] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<RequestRow | null>(
    null,
  );
  // Available DINs are validated server-side during assignment; client-side list is optional.
  const [mainSystems, setMainSystems] = useState<MainSystem[]>([]);
  const [addonGroups, setAddonGroups] = useState<AddonGroup[]>([]);
  const [addonSystems, setAddonSystems] = useState<AddonSystem[]>([]);
  const [selectedMainSystemCode, setSelectedMainSystemCode] = useState<string | null>(null);
  const [selectedAddonSystemCodes, setSelectedAddonSystemCodes] = useState<string[]>([]);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<RequestRow[]>('/requests/inbox');
      setRequests(data);
    } catch {
      message.error('Не удалось загрузить заявки');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();

    const loadReference = async () => {
      try {
        const [ms, groups, systems] = await Promise.all([
          api.get<MainSystem[]>('/reference/main-systems'),
          api.get<AddonGroup[]>('/reference/addon-groups'),
          api.get<AddonSystem[]>('/reference/addon-systems'),
        ]);
        setMainSystems(ms.data);
        setAddonGroups(groups.data);
        setAddonSystems(systems.data);
      } catch {
        // optional
      }
    };
    void loadReference();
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

  const openAssignModal = async (req: RequestRow) => {
    setSelectedRequest(req);
    setAssignModalOpen(true);
    setSelectedMainSystemCode(null);
    setSelectedAddonSystemCodes([]);
  };

  const handleAssign = async () => {
    if (!selectedRequest) return;
    if (!selectedMainSystemCode) {
      message.warning('Выберите основную систему');
      return;
    }
    setAssigning(true);
    try {
      const { data } = await api.post(`/requests/${selectedRequest.id}/assign-by-systems`, {
        mainSystemCode: selectedMainSystemCode,
        addonSystemCodes: selectedAddonSystemCodes.length ? selectedAddonSystemCodes : undefined,
      });
      const addonFiles =
        Array.isArray(data.addons) && data.addons.length
          ? `; допы: ${data.addons.map((a: { fileName: string }) => a.fileName).join(', ')}`
          : '';
      message.success(`Назначено: ${data.main.fileName}${addonFiles}`);
      setAssignModalOpen(false);
      await load();
    } catch (e: unknown) {
      const apiMessage = (data: unknown): unknown => {
        if (!data || typeof data !== 'object') return undefined;
        if ('message' in data) return (data as { message?: unknown }).message;
        return undefined;
      };
      const msg = axios.isAxiosError(e)
        ? apiMessage(e.response?.data) ?? e.message
        : e instanceof Error
          ? e.message
          : 'Ошибка при назначении дистрибутивов';
      message.error(Array.isArray(msg) ? msg.join(', ') : String(msg));
    } finally {
      setAssigning(false);
    }
  };

  const handleComplete = async (req: RequestRow) => {
    try {
      await api.post(`/requests/${req.id}/complete`);
      message.success('Заявка завершена');
      await load();
    } catch {
      message.error('Ошибка при завершении заявки');
    }
  };

  const columns: ColumnsType<RequestRow> = useMemo(
    () => [
      {
        title: 'Организация',
        dataIndex: 'orgName',
        key: 'orgName',
      },
      {
        title: 'Дата установки',
        dataIndex: 'installDate',
        key: 'installDate',
        render: (v: string) => dayjs(v).format('DD.MM.YYYY'),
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
          <Space>
            <Button size="small" onClick={() => void openDetails(r.id)}>
              Карточка
            </Button>
            {(r.status === 'NEW' || r.status === 'SCHEDULED') && (
              <Button size="small" onClick={() => void openAssignModal(r)}>
                Назначить дистрибутивы
              </Button>
            )}
            {r.status === 'IN_PROGRESS' && (
              <Button
                size="small"
                type="primary"
                onClick={() => void handleComplete(r)}
              >
                Завершить
              </Button>
            )}
          </Space>
        ),
      },
    ],
    [],
  );

  return (
    <>
      <PageCard
        title="Очередь на сегодня"
        extra={
          <Button icon={<ReloadOutlined />} onClick={() => void load()}>
            Обновить
          </Button>
        }
      >
        <Table<RequestRow>
          rowKey="id"
          dataSource={requests}
          columns={columns}
          loading={loading}
        />
      </PageCard>

      <RequestDetailsDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        request={drawerLoading ? null : details}
      />

      <Modal
        open={assignModalOpen}
        title="Назначение систем (DIN подбираются автоматически)"
        onOk={() => void handleAssign()}
        confirmLoading={assigning}
        okText="Назначить"
        onCancel={() => setAssignModalOpen(false)}
      >
        <Typography.Paragraph>
          Для заявки:{' '}
          <strong>{selectedRequest ? selectedRequest.orgName : ''}</strong>
        </Typography.Paragraph>
        <Typography.Paragraph type="secondary" style={{ marginBottom: 8 }}>
          Основная система (занимает 1 DIN на 4 дня)
        </Typography.Paragraph>
        <Select<string>
          style={{ width: '100%' }}
          placeholder="Выберите основную систему"
          value={selectedMainSystemCode ?? undefined}
          onChange={(v) => setSelectedMainSystemCode(v)}
          options={mainSystems.map((s) => ({
            label: `${s.title} (${s.code})`,
            value: s.code,
          }))}
        />

        <div style={{ height: 12 }} />

        <Typography.Paragraph type="secondary" style={{ marginBottom: 8 }}>
          Доп‑системы (каждая доп‑система занимает 1 DIN из пула своей группы)
        </Typography.Paragraph>
        <Select<string[]>
          mode="multiple"
          style={{ width: '100%' }}
          placeholder="Выберите доп‑системы"
          value={selectedAddonSystemCodes}
          onChange={(v) => setSelectedAddonSystemCodes(v)}
          options={addonSystems.map((s) => ({
            label: `${s.code} (группа ${addonGroups.find((g) => g.id === s.groupId)?.code ?? '?'})`,
            value: s.code,
          }))}
        />
      </Modal>
    </>
  );
}

