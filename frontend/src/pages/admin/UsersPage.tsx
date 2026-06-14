import { useEffect, useState } from 'react';
import {
  Button,
  Col,
  Form,
  Input,
  Row,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
  message,
  Popconfirm,
} from 'antd';
import { DeleteOutlined, ReloadOutlined, UserAddOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { api } from '../../api/client';
import type { UserRole } from '../../api/types';
import { PageCard } from '../../components/ui/PageCard';
import { roleLabel } from '../../utils/roleLabels';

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
      message.success('Пользователь добавлен');
      form.resetFields();
      void loadUsers();
    } catch {
      message.error('Не удалось создать пользователя');
    } finally {
      setCreating(false);
    }
  };

  const columns: ColumnsType<UserRow> = [
    {
      title: 'Сотрудник',
      key: 'person',
      render: (_, row) => (
        <div>
          <Typography.Text strong>{row.fullName}</Typography.Text>
          <div>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {row.email}
            </Typography.Text>
          </div>
        </div>
      ),
    },
    {
      title: 'Роль',
      dataIndex: 'role',
      key: 'role',
      width: 180,
      render: (role: UserRole, row) => (
        <Select<UserRole>
          value={role}
          style={{ width: '100%' }}
          disabled={savingId === row.id}
          onChange={async (next) => {
            setSavingId(row.id);
            try {
              await api.patch(`/users/${row.id}/role`, { role: next });
              message.success('Роль изменена');
              await loadUsers();
            } catch {
              message.error('Не удалось сменить роль');
            } finally {
              setSavingId(null);
            }
          }}
          options={[
            { value: 'ADMIN', label: roleLabel('ADMIN') },
            { value: 'MANAGER', label: roleLabel('MANAGER') },
            { value: 'OPERATOR', label: roleLabel('OPERATOR') },
          ]}
        />
      ),
    },
    {
      title: 'Доступ',
      key: 'access',
      width: 140,
      render: (_, row) => (
        <Space direction="vertical" size={4}>
          <Switch
            checked={row.isActive}
            disabled={savingId === row.id}
            checkedChildren="Вкл"
            unCheckedChildren="Выкл"
            onChange={async (checked) => {
              setSavingId(row.id);
              try {
                await api.patch(`/users/${row.id}/active`, { isActive: checked });
                message.success(checked ? 'Доступ открыт' : 'Доступ закрыт');
                await loadUsers();
              } catch {
                message.error('Не удалось изменить доступ');
              } finally {
                setSavingId(null);
              }
            }}
          />
          <Tag color={row.isActive ? 'green' : 'default'} style={{ margin: 0 }}>
            {row.isActive ? 'Активен' : 'Заблокирован'}
          </Tag>
        </Space>
      ),
    },
    {
      title: '',
      key: 'actions',
      width: 56,
      align: 'center',
      render: (_, row) => (
        <Popconfirm
          title="Удалить пользователя?"
          okText="Удалить"
          cancelText="Отмена"
          onConfirm={async () => {
            setSavingId(row.id);
            try {
              await api.delete(`/users/${row.id}`);
              message.success('Удалён');
              await loadUsers();
            } catch {
              message.error('Нельзя удалить — есть связанные заявки');
            } finally {
              setSavingId(null);
            }
          }}
        >
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            disabled={savingId === row.id}
          />
        </Popconfirm>
      ),
    },
  ];

  return (
    <Row gutter={[20, 20]}>
      <Col xs={24} lg={7}>
        <PageCard title="Новый сотрудник">
          <Form form={form} layout="vertical" onFinish={handleCreate}>
            <Form.Item
              label="ФИО"
              name="fullName"
              rules={[{ required: true, message: 'Укажите ФИО' }]}
            >
              <Input placeholder="Иванов Иван" />
            </Form.Item>
            <Form.Item
              label="Email"
              name="email"
              rules={[
                { required: true, message: 'Укажите email' },
                { type: 'email', message: 'Некорректный email' },
              ]}
            >
              <Input placeholder="user@company.ru" />
            </Form.Item>
            <Form.Item
              label="Роль"
              name="role"
              initialValue="MANAGER"
              rules={[{ required: true }]}
            >
              <Select
                options={[
                  { value: 'ADMIN', label: roleLabel('ADMIN') },
                  { value: 'MANAGER', label: roleLabel('MANAGER') },
                  { value: 'OPERATOR', label: roleLabel('OPERATOR') },
                ]}
              />
            </Form.Item>
            <Form.Item
              label="Пароль"
              name="password"
              rules={[{ required: true, message: 'Задайте пароль' }]}
            >
              <Input.Password placeholder="Минимум 6 символов" />
            </Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              icon={<UserAddOutlined />}
              loading={creating}
            >
              Добавить
            </Button>
          </Form>
        </PageCard>
      </Col>

      <Col xs={24} lg={17}>
        <PageCard
          title="Сотрудники"
          extra={
            <Button icon={<ReloadOutlined />} onClick={() => void loadUsers()}>
              Обновить
            </Button>
          }
        >
          <Table<UserRow>
            rowKey="id"
            columns={columns}
            dataSource={users}
            loading={loading}
            pagination={{ pageSize: 10, hideOnSinglePage: true }}
          />
        </PageCard>
      </Col>
    </Row>
  );
}
