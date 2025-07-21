// src/App.tsx
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
// import { ConfigProvider } from 'antd';
// import { theme } from '@/theme/index'; // 引入Ant Design主题配置
import { routes } from './router';


const App = () => {
  return (
    // <ConfigProvider theme={theme}>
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
    // </ConfigProvider>
  );
};

export default App;
