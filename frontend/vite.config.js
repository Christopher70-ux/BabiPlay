import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    // En développement, l'API Spring Boot tourne à part sur le port 8080.
    proxy: { '/api': process.env.API_URL || 'http://localhost:8080' },
  },
});
