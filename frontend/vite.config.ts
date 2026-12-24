import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => ({
  base: mode === 'demo' ? '/PasoListo/' : '/',
  plugins: [react(), tailwindcss()],
  build: { rollupOptions: { external: ['html2canvas', 'dompurify', 'canvg'] } },
  server: { proxy: { '/api': 'http://localhost:8080' } },
  test: { environment: 'jsdom', globals: true, setupFiles: './src/pruebas.ts' },
}));
