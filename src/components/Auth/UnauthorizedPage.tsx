// src/components/Auth/UnauthorizedPage.tsx
import React from 'react';
import { Result, Button } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import { StopOutlined } from '@ant-design/icons';

const UnauthorizedPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { requiredRole?: string } | null;

  const handleGoBack = () => {
    navigate(-1);
  };

  const handleGoHome = () => {
    navigate('/');
  };

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '100vh',
      padding: '20px'
    }}>
      <Result
        status="403"
        title="403"
        subTitle={
          state?.requiredRole 
            ? `抱歉，您需要 ${state.requiredRole === 'admin' ? '管理员' : '用户'} 权限才能访问此页面。`
            : "抱歉，您没有权限访问此页面。"
        }
        icon={<StopOutlined />}
        extra={
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Button type="primary" onClick={handleGoHome}>
              返回首页
            </Button>
            <Button onClick={handleGoBack}>
              返回上页
            </Button>
          </div>
        }
      />
    </div>
  );
};

export default UnauthorizedPage;