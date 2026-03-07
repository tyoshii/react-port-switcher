import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  root: path.dirname(new URL(import.meta.url).pathname),
  plugins: [react()],
  resolve: {
    alias: {
      '@tyoshii/react-port-switcher': path.resolve(__dirname, '../src'),
    },
  },
});
