import { useEffect, useState } from 'react';
import { Button, Form, Input, Modal, Space, Switch, Table, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { api } from '../../api/client';
import type { Addon } from '../../api/types';
import axios from 'axios';

type Row = Addon;

export function AddonsAdminPage() {
  const [items, setItems] = useState<Row[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form] = Form.useForm<{
    code: string;
    title: string;
    description?: string;
    requiresDistribution?: boolean;
    isActive?: boolean;
  }>();

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<Row[]>('/addons/admin');
      setItems(data);
    } catch {
      message.error('Не удалось загрузить допы');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const create = async () => {
    try {
      const values = await form.validateFields();
      setCreating(true);
      await api.post('/addons', {
        code: values.code,
        title: values.title,
        description: values.description,
        requiresDistribution: values.requiresDistribution ?? true,
        isActive: values.isActive ?? true,
      });
      message.success('Добавлено');
      setOpen(false);
      form.resetFields();
      await load();
    } catch (e: unknown) {
      if (typeof e === 'object' && e && 'errorFields' in e) return;
      const apiMessage = (data: unknown): unknown => {
        if (!data || typeof data !== 'object') return undefined;
        if ('message' in data) return (data as { message?: unknown }).message;
        return undefined;
      };
      const msg = axios.isAxiosError(e)
        ? apiMessage(e.response?.data) ?? e.message
        : e instanceof Error
          ? e.message
          : 'Ошибка при добавлении';
      message.error(Array.isArray(msg) ? msg.join(', ') : String(msg));
    } finally {
      setCreating(false);
    }
  };

  const columns: ColumnsType<Row> = [
    { title: 'Код', dataIndex: 'code', key: 'code' },
    { title: 'Название', dataIndex: 'title', key: 'title' },
    {
      title: 'Активен',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (v: boolean) => (v ? 'Да' : 'Нет'),
    },
    {
      title: 'Требует дистрибутив',
      dataIndex: 'requiresDistribution',
      key: 'requiresDistribution',
      render: (v: boolean) => (v ? 'Да' : 'Нет'),
    },
  ];

  return (
    <>
      <Space style={{ marginBottom: 16 }}>
        <Button type="primary" onClick={() => setOpen(true)}>
          Добавить доп
        </Button>
        <Button onClick={() => void load()}>Обновить</Button>
      </Space>
      <Table<Row>
        rowKey="id"
        dataSource={items}
        columns={columns}
        loading={loading}
      />

      <Modal
        open={open}
        title="Новый доп"
        onCancel={() => setOpen(false)}
        onOk={() => void create()}
        okText="Создать"
        confirmLoading={creating}
      >
        <Form layout="vertical" form={form} initialValues={{ isActive: true, requiresDistribution: true }}>
          <Form.Item
            label="Код (уникальный)"
            name="code"
            rules={[{ required: true, message: 'Введите код' }]}
          >
            <Input placeholder="например CHANGES_CONTRACTS" />
          </Form.Item>
          <Form.Item
            label="Название"
            name="title"
            rules={[{ required: true, message: 'Введите название' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item label="Описание" name="description">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item
            label="Требует дистрибутив"
            name="requiresDistribution"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
          <Form.Item label="Активен" name="isActive" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

