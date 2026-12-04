import { defineConfig } from 'vitest/config';

// Vitest corre el código de Node: scripts de build, la página de redirección y las funciones de
// /api (server/). Las pruebas de Angular siguen en Karma, que es lo que ya usa el proyecto y corre
// en un navegador.
export default defineConfig({
  test: {
    include: ['scripts/**/*.spec.ts', 'legacy-redirect/**/*.spec.ts', 'server/**/*.spec.ts'],
    environment: 'node',
  },
});
