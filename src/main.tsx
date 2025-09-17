import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux';
import { store } from '@/store/index.ts';
import App from './App.tsx'
import { themes } from './theme';
import { ConfigProvider } from 'antd';
import type { RootState } from '@/store/index.ts';
import {useSelector} from 'react-redux';
import './index.css'

const ThemeProvider = () => {
  const currentTheme = useSelector((state: RootState) => state.ui.theme);
  return (
    <ConfigProvider theme={themes[currentTheme]}>
      <App />
    </ConfigProvider>
  );
};

export default ThemeProvider;

createRoot(document.getElementById('root')!).render(
  <Provider store={store}>
    <ThemeProvider />
  </Provider>
)
