import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'https://telemedicine-management-system-1.onrender.com',
        changeOrigin: true,
      },
    },
  },
});
