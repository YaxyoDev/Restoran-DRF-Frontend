import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://restaurant-drf.up.railway.app',
        changeOrigin: true,
        secure: true,
      },
      '/token': {
        target: 'https://restaurant-drf.up.railway.app',
        changeOrigin: true,
        secure: true,
      },
      '/refresh-token': {
        target: 'https://restaurant-drf.up.railway.app',
        changeOrigin: true,
        secure: true,
      },
      '/verify-token': {
        target: 'https://restaurant-drf.up.railway.app',
        changeOrigin: true,
        secure: true,
      },
      '/media': {
        target: 'https://restaurant-drf.up.railway.app',
        changeOrigin: true,
        secure: true,
      },
    },
  },
});
