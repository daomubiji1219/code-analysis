// src/App.tsx
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { useSelector } from 'react-redux';
import { themes } from '@/theme/index';
import { routes } from './router';
import type { RootState } from '@/store/index';
import { useEffect } from 'react';

const App = () => {
  const currentTheme = useSelector((state: RootState) => state.ui.theme);
  
  // 应用主题到document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', currentTheme.toLowerCase());
  }, [currentTheme]);

  return (
    <ConfigProvider theme={themes[currentTheme]}>
      <Router>
        <Routes>
          {/* 遍历路由配置，生成路由规则 */}
          {routes.map((route, index) => (
            <Route 
              key={index} 
              path={route.path} 
              element={route.element}
            >
              {/* 渲染子路由 */}
              {route.children?.map((childRoute, childIndex) => (
                <Route 
                  key={childIndex} 
                  path={childRoute.path} 
                  element={childRoute.element} 
                />
              ))}
            </Route>
          ))}
        </Routes>
      </Router>
    </ConfigProvider>
  );
};

export default App;
