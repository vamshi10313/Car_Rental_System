import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ children, requireAdmin = false, requireOwner = false, requireCustomer = false }) => {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireAdmin && user?.role !== 'ROLE_ADMIN') {
    if (user?.role === 'ROLE_GARAGE_OWNER') {
      return <Navigate to="/owner/dashboard" replace />;
    }
    return <Navigate to="/customer/home" replace />;
  }

  if (requireOwner && user?.role !== 'ROLE_GARAGE_OWNER') {
    if (user?.role === 'ROLE_ADMIN') {
      return <Navigate to="/admin/dashboard" replace />;
    }
    return <Navigate to="/customer/home" replace />;
  }

  if (requireCustomer && user?.role !== 'ROLE_CUSTOMER') {
    if (user?.role === 'ROLE_ADMIN') {
      return <Navigate to="/admin/dashboard" replace />;
    }
    if (user?.role === 'ROLE_GARAGE_OWNER') {
      return <Navigate to="/owner/dashboard" replace />;
    }
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};
