import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Form,
  InputNumber,
  Select,
  Space,
  Switch,
  Table,
  Typography,
  message,
  Popconfirm,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { api } from '../../api/client';
import { PageCard } from '../../components/ui/PageCard';
import type {
  Distribution,
  DistributionType,
} from '../../api/types';

type BulkForm = {
  fromCode: number;
  toCode: number;
  type: DistributionType;
  isActive: boolean;
};

export function DistributionsAdminPage() {
  const [items, setItems] = useState<Distribution[]>([]);
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [editedCodes, setEditedCodes] = useState<Record<string, string>>({});
  const [form] = Form.useForm<BulkForm>();

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<Distribution[]>('/distributions');
      setItems(data);
    } catch {
      message.error('Не удалось загрузить дистрибутивы');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);
  useEffect(() => {
    // keep default edited codes in sync with fetched items
    setEditedCodes((prev) => {
      const next = { ...prev };
      for (const d of items) {
        if (next[d.id] === undefined) next[d.id] = d.code;
      }
      return next;
    });
  }, [items]);

  const bulkCreate = async (values: BulkForm) => {
    try {
      await api.post('/distributions/bulk', {
        ...values,
        fromCode: String(values.fromCode),
        toCode: String(values.toCode),
      });
      message.success('Квота расширена');
      void load();
    } catch {
      message.error('Ошибка при расширении квоты');
    }
  };

  const updateDist = async (id: string, patch: Partial<Distribution>) => {
    setSavingId(id);
    try {
      await api.patch(`/distributions/${id}`, patch);
      void load();
    } catch {
      message.error('Ошибка при обновлении');
    } finally {
      setSavingId(null);
    }
  };

  const deleteDist = async (id: string) => {
    setSavingId(id);
    try {
      await api.delete(`/distributions/${id}`);
      message.success('Удалено');
      void load();
    } catch {
      message.error('Нельзя удалить (скорее всего есть бронирования)');
    } finally {
      setSavingId(null);
    }
  };

  const columns: ColumnsType<Distribution> = useMemo(
    () => [
      { title: 'Номер', dataIndex: 'code', key: 'code' },
      // дистрибутивы — универсальная единица (не привязаны к системе)
      { title: 'Тип', dataIndex: 'type', key: 'type' },
      {
        title: 'Активен',
        dataIndex: 'isActive',
        key: 'isActive',
        render: (v, d) => (
          <Switch
            checked={!!v}
            loading={savingId === d.id}
            onChange={(checked) => void updateDist(d.id, { isActive: checked })}
          />
        ),
      },
      {
        title: 'Переименовать номер',
        key: 'rename',
        render: (_, d) => (
          <Space>
            <InputNumber
              min={1}
              value={Number(editedCodes[d.id] ?? d.code)}
              onChange={(val) => {
                if (typeof val === 'number' && Number.isFinite(val)) {
                  setEditedCodes((p) => ({ ...p, [d.id]: String(val) }));
                }
              }}
              style={{ width: 160 }}
            />
            <Button
              loading={savingId === d.id}
              onClick={() => {
                const next = editedCodes[d.id];
                if (!next || !/^\d+$/.test(next)) {
                  message.warning('Введите корректный номер');
                  return;
                }
                void updateDist(d.id, { code: next });
              }}
            >
              Сохранить
            </Button>
          </Space>
        ),
      },
      {
        title: 'Удалить',
        key: 'delete',
        render: (_, d) => (
          <Popconfirm
            title="Удалить дистрибутив?"
            okText="Удалить"
            cancelText="Отмена"
            onConfirm={() => void deleteDist(d.id)}
          >
            <Button danger loading={savingId === d.id}>
              Удалить
            </Button>
          </Popconfirm>
        ),
      },
    ],
    [savingId],
  );

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <PageCard title="Расширение квоты (массовое добавление)">
        <Form<BulkForm>
          form={form}
          layout="inline"
          onFinish={bulkCreate}
          initialValues={{
            fromCode: 1,
            toCode: 10,
            type: 'MAIN',
            isActive: true,
          }}
          style={{ rowGap: 12 }}
        >
          <Form.Item name="fromCode" label="С">
            <InputNumber min={1} />
          </Form.Item>
          <Form.Item name="toCode" label="По">
            <InputNumber min={1} />
          </Form.Item>
          <Form.Item name="type" label="Тип">
            <Select
              style={{ width: 140 }}
              options={[
                { value: 'MAIN', label: 'MAIN' },
                { value: 'ADDON', label: 'ADDON' },
              ]}
            />
          </Form.Item>
          <Form.Item name="isActive" label="Активен" valuePropName="checked">
            <Switch />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">
              Добавить
            </Button>
          </Form.Item>
          <Form.Item>
            <Button onClick={() => void load()}>Обновить</Button>
          </Form.Item>
        </Form>
        <Typography.Paragraph type="secondary" style={{ marginTop: 12 }}>
          Если номера уже существуют — они будут пропущены (skipDuplicates).
        </Typography.Paragraph>
      </PageCard>

      <PageCard title="Список дистрибутивов">
        <Table<Distribution>
          rowKey="id"
          dataSource={items}
          columns={columns}
          loading={loading}
        />
      </PageCard>
    </Space>
  );
}

