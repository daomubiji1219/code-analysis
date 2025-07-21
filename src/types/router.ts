// src/types/router.ts
import type { ReactNode } from 'react';

/** 路由配置项类型 */
export interface RouteItem {
  path: string; // 路由路径
  element: ReactNode; // 路由对应组件
  name: string; // 路由名称（用于导航显示）
  icon?: ReactNode; // 路由图标（可选）
  children?: RouteItem[]; // 子路由（可选）
}