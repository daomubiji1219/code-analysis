import type { Config } from 'tailwindcss';
import path from 'path';
import { fileURLToPath } from 'url';
// import animate from 'tailwindcss-animate';

export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
    // 以绝对路径方式让 Tailwind 稳定扫描 flexi-ui 源码
    (() => {
      const __dirname = path.dirname(fileURLToPath(new URL(import.meta.url)));
      const flexiUiSrcAbs = path.resolve(__dirname, '../flexi-ui/src');
      // 转换为 posix，避免 Windows 反斜杠导致的 glob 失效
      return `${flexiUiSrcAbs.replace(/\\\\/g, '/').replace(/\\/g, '/')}/**/*.{js,jsx,ts,tsx}`;
    })(),
  ],
  theme: {
    extend: {
      // 可选：如果你想让动画类可用，可以在这里补充自定义动画
      keyframes: {
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.5s infinite',
      },
    },
  },
//   plugins: [
//     animate,
//   ],
} as Config;