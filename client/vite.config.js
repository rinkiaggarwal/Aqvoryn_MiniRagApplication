import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/health': 'http://localhost:5001',
      '/upload': 'http://localhost:5001',
      '/ask': 'http://localhost:5001',
      '/document': 'http://localhost:5001',
      '/docs': 'http://localhost:5001',
    },
  },
});
