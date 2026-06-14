import { Layout } from 'antd';
import type { ReactNode } from 'react';
import { AppLogo } from '../brand/AppLogo';

const { Content } = Layout;

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <Layout className="auth-layout">
      <Content className="auth-layout__content">
        <div className="auth-layout__shell">
          <AppLogo size={56} centered className="auth-layout__logo" />

          <div className="auth-panel">
            <h1 className="auth-panel__title">Вход в систему</h1>
            <p className="auth-panel__hint">Email и пароль сотрудника</p>
            {children}
          </div>
        </div>
      </Content>
    </Layout>
  );
}
