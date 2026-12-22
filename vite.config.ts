import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  root: 'apps/web',
  plugins: [react()],
  build: { outDir: '../../dist', emptyOutDir: true },
  server: { host: '127.0.0.1', port: 5180, strictPort: true, proxy: { '/api': 'http://127.0.0.1:5182' }, fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.local/**'] } },
  preview: { host: '127.0.0.1', port: 4180, strictPort: true, proxy: { '/api': 'http://127.0.0.1:5182' } },
  test: {
    include: ['src/**/*.test.{ts,tsx}', '../../packages/**/*.test.ts', '../api/**/*.test.ts'],
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    clearMocks: true,
  },
});
