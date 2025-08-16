// src/components/Auth/RegisterPage.tsx
import React, { useEffect } from 'react';
import { Form, Input, Button, Card, Typography, message, Divider } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, UserAddOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import type { RootState, AppDispatch } from '@/store/index';
import { registerAsync, clearError } from '@/store/slices/authSlice';
import type { RegisterData } from '@/types/auth';
import './AuthPages.css';

const { Title, Text } = Typography;

const RegisterPage: React.FC = () => {
  const [form] = Form.useForm();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { isLoading, error, isAuthenticated } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    // 如果已经登录，重定向到首页
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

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

  const handleSubmit = async (values: RegisterData) => {
    // try {
      await dispatch(registerAsync(values)).unwrap();
      message.success('注册成功！欢迎使用AI代码审查工具！');
      navigate('/', { replace: true });
    // } catch (err) {
    //   // 错误已经在reducer中处理
    // }
  };

  const validatePassword = (_: unknown, value: string) => {
    if (!value) {
      return Promise.reject(new Error('请输入密码！'));
    }
    if (value.length < 6) {
      return Promise.reject(new Error('密码至少6个字符！'));
    }
    if (!/(?=.*[a-zA-Z])(?=.*\d)/.test(value)) {
      return Promise.reject(new Error('密码必须包含字母和数字！'));
    }
    return Promise.resolve();
  };

  const validateConfirmPassword = (_: unknown, value: string) => {
    if (!value) {
      return Promise.reject(new Error('请确认密码！'));
    }
    if (value !== form.getFieldValue('password')) {
      return Promise.reject(new Error('两次输入的密码不一致！'));
    }
    return Promise.resolve();
  };

  return (
    <div className="auth-container">
      <div className="auth-background"></div>
      <div className="auth-card-wrapper">
          <Card className="auth-card" variant="borderless">
            <div className="auth-header">
              <div className="auth-logo">
                <UserAddOutlined className="auth-logo-icon" />
              </div>
              <Title level={2} className="auth-title">创建新账户</Title>
              <Text type="secondary" className="auth-subtitle">
                注册账户以使用AI代码审查工具的全部功能
              </Text>
            </div>

            <Form
              form={form}
              name="register"
              onFinish={handleSubmit}
              autoComplete="off"
              size="large"
              className="auth-form"
              scrollToFirstError
            >
              <Form.Item
                name="username"
                rules={[
                  { required: true, message: '请输入用户名！' },
                  { min: 3, message: '用户名至少3个字符！' },
                  { max: 20, message: '用户名最多20个字符！' },
                  { pattern: /^[a-zA-Z0-9_]+$/, message: '用户名只能包含字母、数字和下划线！' }
                ]}
              >
                <Input
                  prefix={<UserOutlined />}
                  placeholder="用户名"
                  autoComplete="username"
                />
              </Form.Item>

              <Form.Item
                name="email"
                rules={[
                  { required: true, message: '请输入邮箱地址！' },
                  { type: 'email', message: '请输入有效的邮箱地址！' }
                ]}
              >
                <Input
                  prefix={<MailOutlined />}
                  placeholder="邮箱地址"
                  autoComplete="email"
                />
              </Form.Item>

              <Form.Item
                name="password"
                rules={[{ validator: validatePassword }]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="密码（至少6位，包含字母和数字）"
                  autoComplete="new-password"
                />
              </Form.Item>

              <Form.Item
                name="confirmPassword"
                dependencies={['password']}
                rules={[{ validator: validateConfirmPassword }]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="确认密码"
                  autoComplete="new-password"
                />
              </Form.Item>

              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={isLoading}
                  block
                  className="auth-submit-btn"
                >
                  注册
                </Button>
              </Form.Item>
            </Form>

            <Divider plain>或</Divider>

            <div className="auth-actions">
              <Text type="secondary">
                已有账户？{' '}
                <Link to="/login" className="auth-link">
                  立即登录
                </Link>
              </Text>
            </div>

            {/* 注册提示 */}
            <div className="auth-tips">
              <Text type="secondary" className="auth-tips-text">
                注册即表示您同意我们的服务条款和隐私政策
              </Text>
            </div>
          </Card>
        </div>
    </div>
  );
};

export default RegisterPage;