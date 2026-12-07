import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' para que la build funcione al abrirla desde archivos locales (Electron later, sin servidor).
export default defineConfig({
  plugins: [react()],
  base: './',
});
