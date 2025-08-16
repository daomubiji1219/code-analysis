// src/components/Auth/ProtectedRoute.tsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Spin } from 'antd';
import type { RootState } from '@/store/index';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  requireRole?: 'admin' | 'user';
  fallback?: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requireAuth = true,
  requireRole,
  fallback
}) => {
  const location = useLocation();
  const { isAuthenticated, user, isLoading } = useSelector((state: RootState) => state.auth);

  // 如果正在加载认证状态，显示加载器
  if (isLoading) {
    return (
      fallback || (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh' 
        }}>
          <Spin size="large" tip="加载中..." />
        </div>
      )
    );
  }

  // 如果需要认证但用户未登录，重定向到登录页
  if (requireAuth && !isAuthenticated) {
    return (
      <Navigate 
        to="/login" 
        state={{ from: location }} 
        replace 
      />
    );
  }

  // 如果需要特定角色但用户角色不匹配
  if (requireRole && user && user.role !== requireRole) {
    return (
      <Navigate 
        to="/unauthorized" 
        state={{ from: location, requiredRole: requireRole }} 
        replace 
      />
    );
  }

  // 如果不需要认证或用户已认证且角色匹配，渲染子组件
  return <>{children}</>;
};

export default ProtectedRoute;