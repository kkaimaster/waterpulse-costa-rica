import { defineConfig } from 'vite';

export default defineConfig({
  envDir: '../../',
  build: { outDir: 'dist', target: 'es2022', sourcemap: false },
  server: { host: '127.0.0.1' },
  preview: { host: '127.0.0.1', allowedHosts: true },
});
