import { Layout, Typography, Grid } from 'antd';

import type { ReactNode } from 'react';



const { Header, Content } = Layout;

const { useBreakpoint } = Grid;



export function AuthLayout({ children }: { children: ReactNode }) {

  const screens = useBreakpoint();

  const split = Boolean(screens.lg);



  return (

    <Layout className="auth-layout">

      <Header className="auth-layout__header">

        ООО «ИнформПравоПлюс»

      </Header>

      <Content className="auth-layout__content">

        <div

          className={[

            'auth-layout__grid',

            split ? 'auth-layout__grid--split' : '',

          ]

            .filter(Boolean)

            .join(' ')}

        >

          {split && (

            <div className="auth-hero">

              <Typography.Title level={2} className="auth-hero__title">

                Внутренняя система заявок

              </Typography.Title>

              <Typography.Paragraph className="auth-hero__text">

                Управление заявками, дистрибутивами и назначениями для офисной

                сети компании.

              </Typography.Paragraph>

              <Typography.Paragraph className="auth-hero__text" style={{ marginBottom: 0 }}>

                Войдите под своей ролью: администратор, менеджер или оператор.

              </Typography.Paragraph>

            </div>

          )}



          <div className="auth-panel">

            <Typography.Title level={3} className="auth-panel__title">

              Вход в систему

            </Typography.Title>

            <Typography.Paragraph type="secondary" style={{ marginBottom: 24 }}>

              Используйте корпоративный email и пароль

            </Typography.Paragraph>

            {children}

          </div>

        </div>

      </Content>

    </Layout>

  );

}


