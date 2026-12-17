import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configuración de Vite: habilita el soporte de React (JSX).
export default defineConfig({
  plugins: [react()],
});
