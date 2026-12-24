import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: '/CARD-FROM-FATE/',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('smplr')) return 'audio-sampler';
            if (id.includes('lucide-react')) return 'ui-icons';
            return 'vendor';
          }
          if (id.includes('/src/audio/') || id.includes('\\src\\audio\\')) {
            return 'audio-engine';
          }
          if (id.includes('/src/vfx/') || id.includes('\\src\\vfx\\')) {
            return 'vfx-engine';
          }
          if (id.includes('/src/data/') || id.includes('\\src\\data\\')) {
            return 'game-data';
          }
          return undefined;
        }
      }
    }
  },
  server: {
    port: 5173,
    host: true
  }
});
