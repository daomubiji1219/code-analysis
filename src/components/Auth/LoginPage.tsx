// src/components/Auth/LoginPage.tsx
import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Card, Typography, Checkbox, message, Divider } from 'antd';
import { UserOutlined, LockOutlined, LoginOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import type { RootState, AppDispatch } from '@/store/index';
import { loginAsync, clearError } from '@/store/slices/authSlice';
import type { LoginCredentials } from '@/types/auth';
import './AuthPages.css';

const { Title, Text } = Typography;

const LoginPage: React.FC = () => {
  const [form] = Form.useForm();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoading, error, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [showDefaultCredentials, setShowDefaultCredentials] = useState(false);

  // 获取重定向路径
  const from = (location.state )?.from?.pathname || '/';

  useEffect(() => {
    // 如果已经登录，重定向到目标页面
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  useEffect(() => {
    // 清除错误信息
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  useEffect(() => {
    // 显示错误消息
    if (error) {
      message.error(error);
    }
  }, [error]);

  const handleSubmit = async (values: LoginCredentials) => {
      await dispatch(loginAsync(values)).unwrap();
      message.success('登录成功！');
      navigate(from, { replace: true });
  };

  const fillDefaultCredentials = () => {
    form.setFieldsValue({
      username: 'admin',
      password: 'admin123',
      rememberMe: true
    });
  };

  return (
    <div className="auth-container">
      <div className="auth-background"></div>
      <div className="auth-card-wrapper">
          <Card className="auth-card" variant="borderless">
            <div className="auth-header">
              <div className="auth-logo">
                <LoginOutlined className="auth-logo-icon" />
              </div>
              <Title level={2} className="auth-title">AI 代码审查工具</Title>
              <Text type="secondary" className="auth-subtitle">
                登录您的账户以开始代码审查
              </Text>
            </div>

            <Form
              form={form}
              name="login"
              onFinish={handleSubmit}
              autoComplete="off"
              size="large"
              className="auth-form"
            >
              <Form.Item
                name="username"
                rules={[
                  { required: true, message: '请输入用户名！' },
                  { min: 3, message: '用户名至少3个字符！' }
                ]}
              >
                <Input
                  prefix={<UserOutlined />}
                  placeholder="用户名"
                  autoComplete="username"
                />
              </Form.Item>

              <Form.Item
                name="password"
                rules={[
                  { required: true, message: '请输入密码！' },
                  { min: 6, message: '密码至少6个字符！' }
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="密码"
                  autoComplete="current-password"
                />
              </Form.Item>

              <Form.Item name="rememberMe" valuePropName="checked">
                <Checkbox>记住我</Checkbox>
              </Form.Item>

              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={isLoading}
                  block
                  className="auth-submit-btn"
                >
                  登录
                </Button>
              </Form.Item>
            </Form>

            <Divider plain>或</Divider>

            <div className="auth-actions">
              <Text type="secondary">
                还没有账户？{' '}
                <Link to="/register" className="auth-link">
                  立即注册
                </Link>
              </Text>
            </div>

            {/* 开发环境显示默认凭据 */}
            {import.meta.env.DEV && (
              <div className="auth-dev-helper">
                <Divider plain>开发模式</Divider>
                <div className="auth-dev-content">
                  <Text type="secondary" className="auth-dev-text">
                    快速登录测试账户
                  </Text>
                  <Button 
                    type="link" 
                    size="small"
                    onClick={() => setShowDefaultCredentials(!showDefaultCredentials)}
                  >
                    {showDefaultCredentials ? '隐藏' : '显示'}默认凭据
                  </Button>
                  {showDefaultCredentials && (
                    <div className="auth-dev-credentials">
                      <Text code>用户名: admin</Text>
                      <Text code>密码: admin123</Text>
                      <Button 
                        type="link" 
                        size="small"
                        onClick={fillDefaultCredentials}
                      >
                        自动填充
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </Card>
        </div>
    </div>
  );
};

export default LoginPage;