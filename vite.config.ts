import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({
  root: 'client',
  base: './',
  plugins: [react(), tailwindcss()],
  server: { allowedHosts: true, host: '0.0.0.0', port: 3000, proxy: { '/api': 'http://127.0.0.1:3001', '/founder': 'http://127.0.0.1:3001' } },
  build: { outDir: '../dist', emptyOutDir: true, chunkSizeWarningLimit: 1800 },
});
