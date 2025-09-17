import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "url";
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // 判断是否为生产环境
  const isProduction = mode === 'production';
  
  return {
    plugins: [
      react({
        // 生产环境移除开发工具
        babel: isProduction ? {
          plugins: [
            // 移除console.log语句（需要安装 babel-plugin-transform-remove-console）
            ['transform-remove-console', { exclude: ['error', 'warn'] }]
          ]
        } : undefined
      }),
      tailwindcss(),
    ],
    
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },

    // 开发服务器配置
    server: {
      fs: {
        allow: ['..', '..']
      },
      // 开发环境端口配置
      port: 5173,
      // 自动打开浏览器
      open: true,
      // 启用热更新
      hmr: true
    },

    // 生产环境构建优化配置
    build: {
      // 输出目录
      outDir: 'dist',
      // 生成源码映射文件（可根据需要关闭以减小包体积）
      sourcemap: isProduction ? false : true,
      // 启用/禁用 minification，或指定使用哪种minifier
      minify: isProduction ? 'terser' : false,
      // 设置最终构建的浏览器兼容目标
      target: 'es2015',
      // 启用/禁用 CSS 代码拆分
      cssCodeSplit: true,
      // 构建后是否生成 manifest.json
      manifest: isProduction,
      // chunk 大小警告的限制（以 kbs 为单位）
      chunkSizeWarningLimit: 1000,
      
      // Rollup 打包配置
      rollupOptions: {
        // 确保外部化处理那些你不想打包进库的依赖
        external: [],
        
        // 自定义底层的 Rollup 打包配置
        output: {
          // 手动代码拆分配置
          manualChunks: {
            // 将React相关库打包到一个chunk
            'react-vendor': ['react', 'react-dom'],
            // 将UI组件库打包到一个chunk
            'ui-vendor': ['antd', '@ant-design/icons', 'lucide-react'],
            // 将状态管理相关库打包到一个chunk
            'state-vendor': ['@reduxjs/toolkit', 'react-redux'],
            // 将路由相关库打包到一个chunk
            'router-vendor': ['react-router-dom'],
            // 将图表库打包到一个chunk
            'chart-vendor': ['recharts'],
            // 将代码编辑器打包到一个chunk
            'editor-vendor': ['@monaco-editor/react'],
            // 将HTTP请求库打包到一个chunk
            'http-vendor': ['axios']
          },
          
          // 用于从入口点创建的块的打包输出格式
          entryFileNames: 'assets/[name]-[hash].js',
          // 用于命名代码拆分时创建的共享块的输出命名
          chunkFileNames: 'assets/[name]-[hash].js',
          // 用于输出静态资源的命名
          assetFileNames: 'assets/[name]-[hash].[ext]'
        }
      }
    },

    // 依赖优化选项
    optimizeDeps: {
      // 需要预构建的依赖项
      include: [
        'react',
        'react-dom',
        'antd',
        '@ant-design/icons',
        'react-redux',
        '@reduxjs/toolkit',
        'react-router-dom',
        'axios'
      ],
      // 排除预构建的依赖项
      exclude: []
    },

    // 静态资源处理
    assetsInclude: ['**/*.woff', '**/*.woff2', '**/*.ttf', '**/*.eot'],

    // CSS 相关配置
    css: {
      // CSS 预处理器配置
      preprocessorOptions: {},
      // 是否开启 CSS source map
      devSourcemap: !isProduction,
      // CSS 模块化配置
      modules: {
        // CSS 类名生成规则
        generateScopedName: isProduction 
          ? '[hash:base64:5]' 
          : '[name]__[local]__[hash:base64:5]'
      }
    },

    // 环境变量配置
    define: {
      // 定义全局常量替换
      __DEV__: !isProduction,
      __PROD__: isProduction
    },

    // 预览服务器配置
    preview: {
      port: 4173,
      open: true
    }
  };
});
