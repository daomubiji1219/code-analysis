// src/router/index.tsx
import { lazy } from 'react';
import type { RouteItem } from '../types/router';
// import { Layout } from 'antd'; // 引入Ant Design布局组件
import EditorPage from '@/features/editor/EditorPage'; // 编辑器页面（假设已创建）
import ReportPage from '@/features/report/ReportPage'; // 分析报告页面（假设已创建）
import AISuggestionsPage from '@/features/ai-suggestions/AISuggestionsPage'; // AI建议页面（假设已创建）
import NotFoundPage from '@/components/NotFoundPage'; // 404页面（假设已创建）
import { LoginPage, RegisterPage, ProfilePage } from '@/components/Auth';
import UnauthorizedPage from '@/components/Auth/UnauthorizedPage';
import ProtectedRoute from '@/components/Auth/ProtectedRoute';

// 懒加载布局组件（若布局复杂可拆分）
const MainLayout = lazy(() => import('../components/Layout/MainLayout'));

/** 基础路由配置 */
export const routes: RouteItem[] = [
  // 认证相关路由（不需要布局）
  {
    path: '/login',
    element: <LoginPage />,
    name: 'Login',
  },
  {
    path: '/register',
    element: <RegisterPage />,
    name: 'Register',
  },
  {
    path: '/unauthorized',
    element: <UnauthorizedPage />,
    name: 'Unauthorized',
  },
  // 主应用路由（需要认证）
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    name: 'Main',
    children: [
      {
        path: '/', // 默认路由（首页）
        element: <EditorPage />,
        name: 'Code Editor',
      },
      {
        path: '/report',
        element: <ReportPage />,
        name: 'Analysis Report',
      },
      {
        path: '/ai-suggestions',
        element: <AISuggestionsPage />,
        name: 'AI Suggestions',
      },
      {
        path: '/profile',
        element: <ProfilePage />,
        name: 'Profile',
      },
    ],
  },
  {
    path: '*', // 404路由
    element: <NotFoundPage />,
    name: 'Not Found',
  },
];

/** 导航菜单路由（用于侧边栏显示） */
export const navRoutes = [
  {
    path: '/',
    name: 'Code Editor',
    icon: '📝',
  },
  {
    path: '/report',
    name: 'Analysis Report',
    icon: '📊',
  },
  {
    path: '/ai-suggestions',
    name: 'AI Suggestions',
    icon: '🤖',
  },
];