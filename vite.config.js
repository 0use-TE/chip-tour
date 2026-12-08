import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages 部署在 https://<用户名>.github.io/chip-tour/ 下，构建时需要子路径
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/chip-tour/' : '/',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        // React 和 three.js 单独成块：改课程内容时这两块文件名不变，浏览器缓存能继续用；
        // antd 交给 Rollup 按页面自动拆，不强行合并（合并会让首屏变大一倍）
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('/three/')) return 'three';
          if (/\/(react|react-dom|react-router|react-router-dom|@remix-run|scheduler)\//.test(id)) return 'react';
          return undefined;
        },
      },
    },
  },
}));
