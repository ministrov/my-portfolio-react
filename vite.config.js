import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Конфигурация Vite для SPA-портфолио.
 *
 * `outDir: 'build'` оставлен вместо дефолтного `dist` сознательно: так продолжают
 * работать `/build` в `.gitignore`, скрипт `npm run prod` (`vite preview`) и
 * внешние настройки деплоя — на хостинг загружается содержимое `build/`.
 *
 * Source maps в сборке выключены (дефолт Vite): иначе вместе с сайтом на сервер
 * уходят карты, по которым читаются исходники. Разовый разбор бандла возможен
 * флагом `--sourcemap` в отдельную папку; `build/` для выкладки никогда не
 * содержит `.map`.
 */
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: 'build',
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',
  },
});
