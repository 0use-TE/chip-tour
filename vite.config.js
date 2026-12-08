import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages 部署在 https://<用户名>.github.io/chip-tour/ 下，构建时需要子路径
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/chip-tour/' : '/',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 2000 },
}));
