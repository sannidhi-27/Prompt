import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { UserRole } from '../../data/types';

interface AuthGuardProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ children, allowedRoles }) => {
  const { user, isAuthenticated } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    // Redirect to matching login page based on target path or default student login
    let loginTarget = '/student/login';
    if (location.pathname.startsWith('/teacher')) {
      loginTarget = '/teacher/login';
    } else if (location.pathname.startsWith('/admin')) {
      loginTarget = '/admin/login';
    }
    return <Navigate to={loginTarget} state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // If admin is logged in, allow them to view all dashboards
    if (user.role === 'admin') {
      return <>{children}</>;
    }
    // Otherwise redirect to their own dashboard
    return <Navigate to={`/${user.role}/dashboard`} replace />;
  }

  return <>{children}</>;
};
