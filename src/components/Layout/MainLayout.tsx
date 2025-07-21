// src/components/Layout/MainLayout.tsx
import { Layout, Menu } from "antd";
import { Outlet, Link, useLocation } from "react-router-dom";
// import { CodeOutlined, BarChartOutlined, LightbulbOutlined } from 'lucide-react';
import { routes } from "@/router/index";
import ToggleTheme from '@/components/Layout/ToggleTheme'
import '@/components/Layout/MainLayout.css'
import { useSelector } from "react-redux";
import type { RootState} from '@/store/index'; // Redux根状态类型
import ToggleSidebar from "@/components/Layout/ToggleSidebar"; 

const { Header, Sider, Content } = Layout;

const MainLayout = () => {
  const location = useLocation(); // 获取当前路由路径
  const sidebarCollapsed = useSelector((state: RootState) => state.ui.isSidebarOpen);



  // 提取子路由作为导航菜单
  const navRoutes = routes.find((route) => route.path === "/")?.children || [];

  return (
    <Layout style={{ minHeight: "100vh" }} className="main-layout">
      {/* 侧边栏导航 */}
      <Sider theme="light"  collapsed={sidebarCollapsed} >
        <div
        className="text"
        >
          AI Code Analyzer
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]} // 高亮当前路由
          items={navRoutes.map((route) => ({
            key: route.path,
            icon: route.icon,
            label: <Link to={route.path}>{route.name}</Link>, // 路由跳转链接
          }))}
        />
      </Sider>

      <Layout>
        {/* 顶部导航 */}
        <Header
          style={{
            background: "#fff",
            padding: "0 20px",
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
          }}
        >
          <ToggleSidebar />
          <ToggleTheme />
        </Header>

        {/* 路由内容出口：当前路由对应的组件将渲染在这里 */}
        <Content style={{ padding: "20px", background: "#f5f5f5" }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
