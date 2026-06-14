import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Col,
  Form,
  Input,
  Row,
  Select,
  Switch,
  Table,
  Tag,
  message,
  Popconfirm,
} from 'antd';
import { DeleteOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { api } from '../../api/client';
import { PageCard } from '../../components/ui/PageCard';
import type { Distribution, DistributionType } from '../../api/types';

type AddForm = {
  code: string;
  type: DistributionType;
  isActive: boolean;
};

export function DistributionsAdminPage() {
  const [items, setItems] = useState<Distribution[]>([]);
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [form] = Form.useForm<AddForm>();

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

  const addOne = async (values: AddForm) => {
    setAdding(true);
    try {
      await api.post('/distributions', {
        code: values.code.trim(),
        type: values.type,
        isActive: values.isActive,
      });
      message.success('DIN добавлен');
      form.resetFields(['code']);
      void load();
    } catch {
      message.error('Не удалось добавить — возможно, номер уже есть');
    } finally {
      setAdding(false);
    }
  };

  const updateActive = async (id: string, isActive: boolean) => {
    setSavingId(id);
    try {
      await api.patch(`/distributions/${id}`, { isActive });
      void load();
    } catch {
      message.error('Ошибка сохранения');
    } finally {
      setSavingId(null);
    }
  };

  const deleteDist = async (id: string) => {
    setSavingId(id);
    try {
      await api.delete(`/distributions/${id}`);
      message.success('Удалён');
      void load();
    } catch {
      message.error('Нельзя удалить — есть бронирования');
    } finally {
      setSavingId(null);
    }
  };

  const columns: ColumnsType<Distribution> = useMemo(
    () => [
      {
        title: 'DIN',
        dataIndex: 'code',
        key: 'code',
        render: (code: string) => <Tag>{code}</Tag>,
      },
      {
        title: 'Тип',
        dataIndex: 'type',
        key: 'type',
        width: 120,
        render: (type: DistributionType) => (
          <Tag color={type === 'MAIN' ? 'blue' : 'purple'}>
            {type === 'MAIN' ? 'Основной' : 'Доп'}
          </Tag>
        ),
      },
      {
        title: 'Активен',
        dataIndex: 'isActive',
        key: 'isActive',
        width: 100,
        render: (v, d) => (
          <Switch
            checked={!!v}
            loading={savingId === d.id}
            onChange={(checked) => void updateActive(d.id, checked)}
          />
        ),
      },
      {
        title: '',
        key: 'delete',
        width: 56,
        align: 'center',
        render: (_, d) => (
          <Popconfirm
            title="Удалить DIN?"
            okText="Удалить"
            cancelText="Отмена"
            onConfirm={() => void deleteDist(d.id)}
          >
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              loading={savingId === d.id}
            />
          </Popconfirm>
        ),
      },
    ],
    [savingId],
  );

  return (
    <Row gutter={[20, 20]}>
      <Col xs={24} lg={7}>
        <PageCard title="Добавить DIN">
          <Form
            form={form}
            layout="vertical"
            onFinish={addOne}
            initialValues={{ type: 'MAIN', isActive: true }}
          >
            <Form.Item
              label="Номер"
              name="code"
              rules={[
                { required: true, message: 'Введите номер' },
                { pattern: /^\d+$/, message: 'Только цифры' },
              ]}
            >
              <Input placeholder="793205" inputMode="numeric" />
            </Form.Item>
            <Form.Item label="Тип" name="type" rules={[{ required: true }]}>
              <Select
                options={[
                  { value: 'MAIN', label: 'Основной' },
                  { value: 'ADDON', label: 'Доп' },
                ]}
              />
            </Form.Item>
            <Form.Item label="Активен" name="isActive" valuePropName="checked">
              <Switch />
            </Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              icon={<PlusOutlined />}
              loading={adding}
            >
              Добавить
            </Button>
          </Form>
        </PageCard>
      </Col>

      <Col xs={24} lg={17}>
        <PageCard
          title="Список"
          extra={
            <Button icon={<ReloadOutlined />} onClick={() => void load()}>
              Обновить
            </Button>
          }
        >
          <Table<Distribution>
            rowKey="id"
            dataSource={items}
            columns={columns}
            loading={loading}
            pagination={{ pageSize: 15, hideOnSinglePage: true }}
          />
        </PageCard>
      </Col>
    </Row>
  );
}
