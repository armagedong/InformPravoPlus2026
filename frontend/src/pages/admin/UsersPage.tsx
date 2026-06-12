import { useEffect, useState } from 'react';
import {
  Button,
  Form,
  Input,
  Select,
  Space,
  Table,
  Tag,
  message,
  Switch,
  Popconfirm,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { api } from '../../api/client';
import type { UserRole } from '../../api/types';
import { PageCard } from '../../components/ui/PageCard';

type UserRow = {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
};

type CreateUserForm = {
  email: string;
  fullName: string;
  role: UserRole;
  password: string;
};

export function UsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [form] = Form.useForm<CreateUserForm>();

  const loadUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<UserRow[]>('/users');
      setUsers(data);
    } catch {
      message.error('Не удалось загрузить пользователей');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadUsers();
  }, []);

  const handleCreate = async (values: CreateUserForm) => {
    setCreating(true);
    try {
      await api.post('/users', values);
      message.success('Пользователь создан');
      form.resetFields();
      void loadUsers();
    } catch {
      message.error('Ошибка при создании пользователя');
    } finally {
      setCreating(false);
    }
  };

  const columns: ColumnsType<UserRow> = [
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'ФИО',
      dataIndex: 'fullName',
      key: 'fullName',
    },
    {
      title: 'Роль',
      dataIndex: 'role',
      key: 'role',
      render: (role: UserRole, row) => {
        const color =
          role === 'ADMIN' ? 'red' : role === 'MANAGER' ? 'blue' : 'green';
        const label =
          role === 'ADMIN' ? 'Админ' : role === 'MANAGER' ? 'Менеджер' : 'Оператор';
        return (
          <Space>
            <Tag color={color}>{label}</Tag>
            <Select<UserRole>
              size="small"
              value={role}
              style={{ width: 140 }}
              disabled={savingId === row.id}
              onChange={async (next) => {
                setSavingId(row.id);
                try {
                  await api.patch(`/users/${row.id}/role`, { role: next });
                  message.success('Роль обновлена');
                  await loadUsers();
                } catch {
                  message.error('Не удалось сменить роль');
                } finally {
                  setSavingId(null);
                }
              }}
              options={[
                { value: 'ADMIN', label: 'Админ' },
                { value: 'MANAGER', label: 'Менеджер' },
                { value: 'OPERATOR', label: 'Оператор' },
              ]}
            />
          </Space>
        );
      },
    },
    {
      title: 'Статус',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive: boolean, row) => (
        <Space>
          <Tag color={isActive ? 'green' : 'default'}>
            {isActive ? 'Активен' : 'Заблокирован'}
          </Tag>
          <Switch
            checked={isActive}
            disabled={savingId === row.id}
            onChange={async (checked) => {
              setSavingId(row.id);
              try {
                await api.patch(`/users/${row.id}/active`, { isActive: checked });
                message.success('Статус обновлён');
                await loadUsers();
              } catch {
                message.error('Не удалось изменить статус');
              } finally {
                setSavingId(null);
              }
            }}
          />
        </Space>
      ),
    },
    {
      title: 'Удалить',
      key: 'delete',
      render: (_, row) => (
        <Popconfirm
          title="Удалить пользователя?"
          okText="Удалить"
          cancelText="Отмена"
          onConfirm={async () => {
            setSavingId(row.id);
            try {
              await api.delete(`/users/${row.id}`);
              message.success('Пользователь удалён');
              await loadUsers();
            } catch {
              message.error('Не удалось удалить (возможно, пользователь связан с заявками)');
            } finally {
              setSavingId(null);
            }
          }}
        >
          <Button danger size="small" disabled={savingId === row.id}>
            Удалить
          </Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <PageCard title="Новый пользователь">
      <Form
        form={form}
        layout="inline"
        onFinish={handleCreate}
        style={{ rowGap: 12 }}
      >
        <Form.Item
          label="Email"
          name="email"
          rules={[{ required: true, message: 'Введите email' }]}
        >
          <Input type="email" />
        </Form.Item>
        <Form.Item
          label="ФИО"
          name="fullName"
          rules={[{ required: true, message: 'Введите ФИО' }]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          label="Роль"
          name="role"
          rules={[{ required: true, message: 'Выберите роль' }]}
        >
          <Select<UserRole>
            style={{ width: 140 }}
            options={[
              { value: 'ADMIN', label: 'Админ' },
              { value: 'MANAGER', label: 'Менеджер' },
              { value: 'OPERATOR', label: 'Оператор' },
            ]}
          />
        </Form.Item>
        <Form.Item
          label="Пароль"
          name="password"
          rules={[{ required: true, message: 'Введите пароль' }]}
        >
          <Input.Password />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={creating}>
            Создать
          </Button>
        </Form.Item>
      </Form>
      </PageCard>

      <PageCard title="Список пользователей">
      <Table<UserRow>
        rowKey="id"
        columns={columns}
        dataSource={users}
        loading={loading}
      />
      </PageCard>
    </Space>
  );
}

