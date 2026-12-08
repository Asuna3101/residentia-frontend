import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import AppLayout from '../layout/AppLayout';

export default function ProtectedRoute({ withLayout = false }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (withLayout) {
    return (
      <AppLayout>
        <Outlet />
      </AppLayout>
    );
  }

  return <Outlet />;
}
