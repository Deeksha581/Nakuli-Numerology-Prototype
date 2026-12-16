import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        // Use IPv4 explicitly so Vite's proxy reaches the API on Windows even
        // when `localhost` resolves to IPv6 first.
        target: 'http://127.0.0.1:3001',
        changeOrigin: true,
      },
    },
  },
});
