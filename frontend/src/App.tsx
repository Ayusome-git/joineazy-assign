import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { LoadingState } from './components/common/LoadingState';
import { AppLayout } from './components/layout/AppLayout';
import { AppProvider } from './context/AppContext';
import { useApp } from './hooks/useApp';
import { AdminDashboard } from './pages/AdminDashboard';
import { LoginPage } from './pages/LoginPage';
import { StudentDashboard } from './pages/StudentDashboard';
import type { UserRole } from './types';

function getDefaultRoute(role: UserRole): string {
  return role === 'admin' ? '/admin' : '/student';
}

interface ProtectedRouteProps {
  allowedRole: UserRole;
  children: ReactNode;
}

function ProtectedRoute({ allowedRole, children }: ProtectedRouteProps) {
  const { currentUser, isLoading } = useApp();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (currentUser.role !== allowedRole) {
    return <Navigate to={getDefaultRoute(currentUser.role)} replace />;
  }

  return <AppLayout>{isLoading ? <LoadingState /> : children}</AppLayout>;
}

function AppRoutes() {
  const { currentUser } = useApp();
  const homeRoute = currentUser ? getDefaultRoute(currentUser.role) : '/login';

  return (
    <Routes>
      <Route
        path="/login"
        element={
          currentUser ? <Navigate to={homeRoute} replace /> : <LoginPage />
        }
      />
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRole="student">
            <StudentDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to={homeRoute} replace />} />
    </Routes>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}

export default App;
