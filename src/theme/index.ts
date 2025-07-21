// src/theme/index.ts
// 明亮主题配置
export const lightTheme = {
  token: {
    colorPrimary: '#1890ff', // 主色调
    borderRadius: 8, // 全局圆角
    colorBgContainer: '#ffffff', // 容器背景色
    colorTextBase: '#333333', // 基础文本色
    wireframe: false, // 关闭线框模式
  },
  components: {
    Layout: {
      bodyBg: '#f5f5f5', // 布局主体背景
      headerBg: '#001529', // 头部背景
      headerColor: '#ffffff', // 头部文本色
    },
    Button: {
      borderRadius: 6, // 按钮圆角
    },
  },
};

// 暗黑主题配置
export const darkTheme = {
  token: {
    colorPrimary: '#40a9ff', // 暗黑模式主色调
    borderRadius: 8,
    colorBgContainer: '#141414', // 容器背景色（暗黑）
    colorTextBase: '#e0e0e0', // 基础文本色（暗黑）
    wireframe: false,
  },
  components: {
    Layout: {
      bodyBg: '#1f1f1f', // 布局主体背景（暗黑）
      headerBg: '#000a12', // 头部背景（暗黑）
      headerColor: '#e0e0e0', // 头部文本色（暗黑）
    },
    Button: {
      borderRadius: 6,
    },
  },
};

// 默认导出主题映射，方便根据模式获取
export const themes = {
  Light: lightTheme,
  Dark: darkTheme,
};