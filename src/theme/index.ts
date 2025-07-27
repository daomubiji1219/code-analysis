// src/theme/index.ts
// 明亮主题配置
export const lightTheme = {
  token: {
    colorPrimary: '#1677ff', // 更现代的蓝色主色调
    borderRadius: 8,
    colorBgContainer: '#ffffff',
    colorTextBase: '#262626', // 更深的文本色，提高可读性
    colorBgLayout: '#f8fafc', // 更柔和的布局背景
    wireframe: false,
  },
  components: {
    Layout: {
      bodyBg: '#f8fafc', // 更柔和的背景色
      headerBg: '#ffffff', // 白色头部背景
      headerColor: '#262626', // 深色文本
      siderBg: '#ffffff', // 侧边栏背景
    },
    Button: {
      borderRadius: 8,
      colorPrimary: '#1677ff',
      algorithm: true, // 启用算法生成的颜色
    },
    Menu: {
      itemBg: 'transparent',
      itemSelectedBg: '#e6f4ff',
      itemSelectedColor: '#1677ff',
      itemHoverBg: '#f0f9ff',
    },
  },
};

// 暗黑主题配置
export const darkTheme = {
  token: {
    colorPrimary: '#4096ff', // 暗黑模式下更亮的主色调
    borderRadius: 8,
    colorBgContainer: '#1f1f1f', // 深色容器背景
    colorTextBase: '#e8e8e8', // 更亮的文本色
    colorBgLayout: '#0f0f0f', // 更深的布局背景
    wireframe: false,
  },
  components: {
    Layout: {
      bodyBg: '#0f0f0f', // 深色背景
      headerBg: '#1f1f1f', // 深色头部
      headerColor: '#e8e8e8', // 亮色文本
      siderBg: '#1f1f1f', // 深色侧边栏
    },
    Button: {
      borderRadius: 8,
      colorPrimary: '#4096ff',
      algorithm: true,
    },
    Menu: {
      itemBg: 'transparent',
      itemSelectedBg: '#1e3a8a',
      itemSelectedColor: '#4096ff',
      itemHoverBg: '#1e293b',
    },
  },
};

// 默认导出主题映射，方便根据模式获取
export const themes = {
  Light: lightTheme,
  Dark: darkTheme,
};