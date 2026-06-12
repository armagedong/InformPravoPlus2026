import { Alert, Button, Form, Input } from 'antd';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import type { UserRole } from '../api/types';

type LoginFormValues = {
  email: string;
  password: string;
};

function roleDefaultRoute(role: UserRole): string {
  if (role === 'ADMIN') return '/admin/users';
  if (role === 'MANAGER') return '/manager/requests';
  return '/operator/today';
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onFinish = async (values: LoginFormValues) => {
    setError(null);
    setSubmitting(true);
    try {
      await login(values.email, values.password);
      const stored = localStorage.getItem('authUser');
      if (stored) {
        const user = JSON.parse(stored) as { role: UserRole };
        navigate(roleDefaultRoute(user.role), { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch {
      setError('Неверный email или пароль');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Form layout="vertical" size="large" onFinish={onFinish}>
      {error && (
        <Alert
          type="error"
          message={error}
          style={{ marginBottom: 16 }}
          showIcon
        />
      )}
      <Form.Item
        label="Email"
        name="email"
        rules={[{ required: true, message: 'Введите email' }]}
      >
        <Input type="email" autoComplete="username" />
      </Form.Item>
      <Form.Item
        label="Пароль"
        name="password"
        rules={[{ required: true, message: 'Введите пароль' }]}
      >
        <Input.Password autoComplete="current-password" />
      </Form.Item>
      <Form.Item>
        <Button
          type="primary"
          htmlType="submit"
          block
          loading={submitting}
        >
          Войти
        </Button>
      </Form.Item>
    </Form>
  );
}

