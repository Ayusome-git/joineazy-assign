import { Navigate, Outlet } from 'react-router-dom';
import { AppShellSkeleton } from '../components/common/AppShellSkeleton';
import { useAuth } from '../hooks/useAuth';

export function ProtectedRoute() {
  const { user, isInitializing } = useAuth();

  if (isInitializing) {
    return <AppShellSkeleton />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
