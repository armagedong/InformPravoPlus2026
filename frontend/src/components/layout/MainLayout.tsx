import {

  Layout,

  Menu,

  Button,

  Space,

  Flex,

} from 'antd';

import {

  UserOutlined,

  LogoutOutlined,

  DashboardOutlined,

  TeamOutlined,

  DatabaseOutlined,

  AppstoreOutlined,

  FileTextOutlined,

  PlusCircleOutlined,

  CalendarOutlined,

  MessageOutlined,

  BarChartOutlined,

} from '@ant-design/icons';

import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '../../auth/useAuth';

import { useRoleNotifications } from '../../notifications/useRoleNotifications';

import { getPageMeta } from './pageMeta';

import { PageHeader } from '../ui/PageHeader';

import { roleLabel } from '../../utils/roleLabels';

import { AppLogo } from '../brand/AppLogo';



const { Header, Sider, Content } = Layout;



type MenuKey =

  | 'admin-dashboard'

  | 'admin-users'

  | 'admin-dists'

  | 'admin-addons'

  | 'manager-requests'

  | 'manager-create'

  | 'manager-dists'

  | 'manager-stats'

  | 'operator-dashboard'

  | 'operator-today'

  | 'chat';



export function MainLayout() {

  const { user, logout } = useAuth();

  useRoleNotifications();

  const navigate = useNavigate();

  const location = useLocation();



  const role = user?.role;

  const pageMeta = getPageMeta(location.pathname);



  const chatItem = {

    key: 'chat' as MenuKey,

    icon: <MessageOutlined />,

    label: <Link to="/chat">Чат</Link>,

  };



  const items = [

    ...(role === 'ADMIN'

      ? [

          {

            key: 'admin-dashboard' as MenuKey,

            icon: <DashboardOutlined />,

            label: <Link to="/admin">Дашборд</Link>,

          },

          {

            key: 'admin-users' as MenuKey,

            icon: <TeamOutlined />,

            label: <Link to="/admin/users">Пользователи</Link>,

          },

          {

            key: 'admin-dists' as MenuKey,

            icon: <DatabaseOutlined />,

            label: <Link to="/admin/distributions">Дистрибутивы</Link>,

          },

          {

            key: 'admin-addons' as MenuKey,

            icon: <AppstoreOutlined />,

            label: <Link to="/admin/addons">Допы</Link>,

          },

        ]

      : []),

    ...(role === 'MANAGER'

      ? [

          {

            key: 'manager-requests' as MenuKey,

            icon: <FileTextOutlined />,

            label: <Link to="/manager/requests">Мои заявки</Link>,

          },

          {

            key: 'manager-create' as MenuKey,

            icon: <PlusCircleOutlined />,

            label: <Link to="/manager/requests/new">Новая заявка</Link>,

          },

          {

            key: 'manager-dists' as MenuKey,

            icon: <DatabaseOutlined />,

            label: <Link to="/manager/distributions">Дистрибутивы</Link>,

          },

          {

            key: 'manager-stats' as MenuKey,

            icon: <BarChartOutlined />,

            label: <Link to="/manager/statistics">Статистика</Link>,

          },

        ]

      : []),

    ...(role === 'OPERATOR'

      ? [

          {

            key: 'operator-dashboard' as MenuKey,

            icon: <DashboardOutlined />,

            label: <Link to="/operator">Дашборд</Link>,

          },

          {

            key: 'operator-today' as MenuKey,

            icon: <CalendarOutlined />,

            label: <Link to="/operator/today">Заявки на сегодня</Link>,

          },

        ]

      : []),

    chatItem,

  ];



  const selectedKey: MenuKey | undefined = (() => {

    if (location.pathname.startsWith('/chat')) return 'chat';

    if (role === 'ADMIN') {

      if (location.pathname.startsWith('/admin/users')) return 'admin-users';

      if (location.pathname.startsWith('/admin/distributions')) return 'admin-dists';

      if (location.pathname.startsWith('/admin/addons')) return 'admin-addons';

      if (location.pathname.startsWith('/admin')) return 'admin-dashboard';

    }

    if (role === 'MANAGER') {

      if (location.pathname.startsWith('/manager/requests/new'))

        return 'manager-create';

      if (location.pathname.startsWith('/manager/requests'))

        return 'manager-requests';

      if (location.pathname.startsWith('/manager/distributions'))

        return 'manager-dists';

      if (location.pathname.startsWith('/manager/statistics'))

        return 'manager-stats';

    }

    if (role === 'OPERATOR') {

      if (location.pathname.startsWith('/operator/today')) return 'operator-today';

      if (location.pathname.startsWith('/operator')) return 'operator-dashboard';

    }

    return undefined;

  })();



  const handleLogout = () => {

    logout();

    navigate('/login');

  };



  return (

    <Layout className="app-layout">

      <Sider

        className="app-sider"

        breakpoint="lg"

        collapsedWidth="0"

        width={248}

      >

        <div className="app-sider__brand">

          <AppLogo size={40} variant="light" />

        </div>

        <Menu

          theme="dark"

          mode="inline"

          selectedKeys={selectedKey ? [selectedKey] : []}

          items={items}

        />

      </Sider>

      <Layout>

        <Header className="app-header app-header--user-only">

          {user && (

            <Space size={12}>

              <Flex align="center" gap={10} className="app-header__user">

                <UserOutlined style={{ color: '#64748b' }} />

                <span style={{ fontWeight: 500 }}>{user.fullName}</span>

                <span className="app-header__role">{roleLabel(user.role)}</span>

              </Flex>

              <Button

                icon={<LogoutOutlined />}

                onClick={handleLogout}

              >

                Выйти

              </Button>

            </Space>

          )}

        </Header>

        <Content className="app-content">

          <div className="app-content__inner">

            <PageHeader title={pageMeta.title} subtitle={pageMeta.subtitle} />

            <Outlet />

          </div>

        </Content>

      </Layout>

    </Layout>

  );

}


