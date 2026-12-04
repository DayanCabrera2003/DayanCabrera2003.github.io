import { defineConfig } from 'vitest/config';

// Vitest corre solo el código de Node (scripts de build y la página de redirección).
// Las pruebas de Angular siguen en Karma, que es lo que ya usa el proyecto y corre en un navegador.
export default defineConfig({
  test: {
    include: ['scripts/**/*.spec.ts', 'legacy-redirect/**/*.spec.ts'],
    environment: 'node',
  },
});
