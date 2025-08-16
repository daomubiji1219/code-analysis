// src/components/Layout/MainLayout.tsx
import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from '@/store/index';
import { toggleSidebar } from '@/store/slices/uiSlice';
import { Outlet, Link, useLocation } from "react-router-dom";
import { navRoutes } from "@/router/index";
import ToggleTheme from '@/components/Layout/ToggleTheme'
import UserMenu from '@/components/Layout/UserMenu'
import '@/components/Layout/MainLayout.css'
import ToggleSidebar from "@/components/Layout/ToggleSidebar"; 

const MainLayout = () => {
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  const sidebarCollapsed = useSelector((state: RootState) => state.ui.isSidebarOpen);
  // navRoutes 已经从路由配置中导入

  // 判断是否为移动端，window.matchMedia创建媒体查询对象，判断是否符合(max-width: 900px)
  const isMobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 900px)').matches;

  // 菜单点击：移动端时关闭侧边栏
  const handleMenuClick = () => {
    if (isMobile && sidebarCollapsed) {
      dispatch(toggleSidebar());
    }
  };

  // 遮罩点击：关闭侧边栏
  const handleMaskClick = () => {
    if (sidebarCollapsed) {
      dispatch(toggleSidebar());
    }
  };

  return (
    <div className="main-layout-grid">
      {/* 侧边栏导航 */}
      <div
        className={`sidebar-area${isMobile ? ' mobile' : ''}${sidebarCollapsed ? ' open' : ''}`}
      >
        <div className="text">AI Code Analyzer</div>
        <ul className="sidebar-nav">
          {navRoutes.map((route) => (
            <li
              key={route.path}
              className={location.pathname === route.path ? 'active' : ''}
              onClick={handleMenuClick}
            >
              {route.icon && <span className="sidebar-icon">{route.icon}</span>}
              <Link to={route.path}>{route.name}</Link>
            </li>
          ))}
        </ul>
      </div>
      {/* 遮罩层，仅移动端且侧边栏展开时显示 */}
      {isMobile && sidebarCollapsed && (
        <div className="sidebar-mask" onClick={handleMaskClick} />
      )}
      {/* 顶部导航 */}
      <div className="header-area" >
        <ToggleSidebar />
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <UserMenu />
          <ToggleTheme />
        </div>
      </div>
      {/* 路由内容出口 */}
      <div className="content-area">
        <Outlet />
      </div>
    </div>
  );
};

export default MainLayout;
