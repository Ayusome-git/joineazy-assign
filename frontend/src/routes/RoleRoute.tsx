import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import type { Role } from '../types';

interface RoleRouteProps {
  allowedRole: Role;
}

export function RoleRoute({ allowedRole }: RoleRouteProps) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== allowedRole) {
    return (
      <Navigate
        to={user.role === 'PROFESSOR' ? '/professor' : '/student'}
        replace
      />
    );
  }

  return <Outlet />;
}
