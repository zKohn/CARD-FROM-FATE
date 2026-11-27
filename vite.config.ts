import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: '/CARD-FROM-FATE/',
  plugins: [
    react(),
    tailwindcss()
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'lucide-react', 'canvas-confetti'],
          gameData: [
            './src/data/dungeons.ts',
            './src/data/newDungeons.ts',
            './src/data/combos.ts',
            './src/data/fairies.ts',
            './src/data/equipment.ts'
          ]
        }
      }
    }
  },
  server: {
    port: 5173,
    host: true
  }
});
