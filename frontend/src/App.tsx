import { Navigate, Route, Routes } from 'react-router-dom';
import { Spin, Typography } from 'antd';
import { useAuth } from './auth/useAuth.ts';
import { AuthLayout } from './components/layout/AuthLayout.tsx';
import { MainLayout } from './components/layout/MainLayout.tsx';
import { LoginPage } from './pages/LoginPage.tsx';
import { UsersPage } from './pages/admin/UsersPage.tsx';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage.tsx';
import { DistributionsAdminPage } from './pages/admin/DistributionsAdminPage.tsx';
import { AddonsAdminPage } from './pages/admin/AddonsAdminPage.tsx';
import { RequestsListPage } from './pages/manager/RequestsListPage.tsx';
import { CreateRequestPage } from './pages/manager/CreateRequestPage.tsx';
import { DistributionsStatusPage } from './pages/manager/DistributionsStatusPage.tsx';
import { ManagerStatisticsPage } from './pages/manager/ManagerStatisticsPage.tsx';
import { TodayRequestsPage } from './pages/operator/TodayRequestsPage.tsx';
import { OperatorDashboardPage } from './pages/operator/OperatorDashboardPage.tsx';
import { StaffChatPage } from './pages/chat/StaffChatPage.tsx';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="app-loading">
        <Spin size="large" />
        <Typography.Text className="app-loading__text">
          Загрузка системы…
        </Typography.Text>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          <AuthLayout>
            <LoginPage />
          </AuthLayout>
        }
      />

      <Route
        path="/"
        element={user ? <MainLayout /> : <Navigate to="/login" replace />}
      >
        <Route
          index
          element={
            user ? (
              user.role === 'ADMIN' ? (
                <Navigate to="/admin" replace />
              ) : user.role === 'MANAGER' ? (
                <Navigate to="/manager/requests" replace />
              ) : (
                <Navigate to="/operator" replace />
              )
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route path="admin">
          <Route index element={<AdminDashboardPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="distributions" element={<DistributionsAdminPage />} />
          <Route path="addons" element={<AddonsAdminPage />} />
        </Route>

        <Route path="manager">
          <Route path="requests" element={<RequestsListPage />} />
          <Route path="requests/new" element={<CreateRequestPage />} />
          <Route path="distributions" element={<DistributionsStatusPage />} />
          <Route path="statistics" element={<ManagerStatisticsPage />} />
        </Route>

        <Route path="operator">
          <Route index element={<OperatorDashboardPage />} />
          <Route path="today" element={<TodayRequestsPage />} />
        </Route>

        <Route path="chat" element={<StaffChatPage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
