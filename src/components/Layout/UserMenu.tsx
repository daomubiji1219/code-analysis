// src/components/Layout/UserMenu.tsx
import React from 'react';
import { Dropdown, Avatar, Space, Typography, Button } from 'antd';
import type { MenuProps } from 'antd';
import {
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
  LoginOutlined,
  UserAddOutlined,
} from '@ant-design/icons';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { RootState, AppDispatch } from '@/store/index';
import { logout } from '@/store/slices/authSlice';

const { Text } = Typography;

const UserMenu: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    switch (key) {
      case 'profile':
        navigate('/profile');
        break;
      case 'logout':
        handleLogout();
        break;
      case 'login':
        navigate('/login');
        break;
      case 'register':
        navigate('/register');
        break;
      default:
        break;
    }
  };

  // 已登录用户的菜单项
  const authenticatedMenuItems: MenuProps['items'] = [
    {
      key: 'user-info',
      label: (
        <div style={{ padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
          <div style={{ fontWeight: 500 }}>{user?.username}</div>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {user?.email}
          </Text>
        </div>
      ),
      disabled: true,
    },
    {
      type: 'divider',
    },
    {
      key: 'profile',
      label: '个人资料',
      icon: <UserOutlined />,
    },
    {
      key: 'settings',
      label: '设置',
      icon: <SettingOutlined />,
      disabled: true, // 暂时禁用，可以后续实现
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      label: '退出登录',
      icon: <LogoutOutlined />,
      danger: true,
    },
  ];

  // // 未登录用户的菜单项
  // const unauthenticatedMenuItems: MenuProps['items'] = [
  //   {
  //     key: 'login',
  //     label: '登录',
  //     icon: <LoginOutlined />,
  //   },
  //   {
  //     key: 'register',
  //     label: '注册',
  //     icon: <UserAddOutlined />,
  //   },
  // ];

  if (!isAuthenticated) {
    // 未登录状态：显示登录/注册按钮
    return (
      <Space>
        <Button 
          type="text" 
          icon={<LoginOutlined />}
          onClick={() => navigate('/login')}
        >
          登录
        </Button>
        <Button 
          type="primary" 
          icon={<UserAddOutlined />}
          onClick={() => navigate('/register')}
          size="small"
        >
          注册
        </Button>
      </Space>
    );
  }

  // 已登录状态：显示用户头像和下拉菜单
  return (
    <Dropdown
      menu={{
        items: authenticatedMenuItems,
        onClick: handleMenuClick,
      }}
      placement="bottomRight"
      arrow
      trigger={['click']}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          cursor: 'pointer',
          padding: '4px 8px',
          borderRadius: '6px',
          transition: 'background-color 0.2s',
        }}
        className="user-menu-trigger"
      >
        <Space>
          <Avatar
            size="small"
            src={user?.avatar}
            icon={<UserOutlined />}
            style={{ backgroundColor: '#1890ff' }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <Text
              style={{
                fontSize: '14px',
                fontWeight: 500,
                lineHeight: 1.2,
                maxWidth: '100px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {user?.username}
            </Text>
            <Text
              type="secondary"
              style={{
                fontSize: '12px',
                lineHeight: 1,
              }}
            >
              {user?.role === 'admin' ? '管理员' : '用户'}
            </Text>
          </div>
        </Space>
      </div>
    </Dropdown>
  );
};

export default UserMenu;