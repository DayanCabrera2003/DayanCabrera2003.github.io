# Portafolio de Dayan Cabrera Corvo

Sitio personal en Angular 20, prerenderizado como HTML estático en inglés (`/`) y español (`/es/`)
y desplegado en Vercel.

## Desarrollo

```bash
npm ci
npm start            # http://localhost:4200
```

## Pruebas

```bash
npm run test:ci      # Angular (Karma y Jasmine, en Chrome sin interfaz)
                     # con Chromium en vez de Chrome: CHROME_BIN=/usr/bin/chromium-browser npm run test:ci
npm run test:node    # scripts de build y redirección (Vitest)
npm run build        # build de producción con CSP aplicada
npm run e2e          # Playwright sobre el build: carga sin violaciones de CSP
```

`npm run typecheck:scripts` revisa los tipos del código que no compila Angular.

## Despliegue

Vercel construye y publica cada push a `main` según `vercel.json`. El CI de GitHub
(`.github/workflows/ci.yml`) corre las pruebas, `npm audit`, el build, las pruebas E2E y gitleaks, pero no despliega.

### Seguridad

- **CSP en dos partes.** El sitio es estático, así que no hay nonce por petición. Después de
  `ng build`, `scripts/csp-hashes.ts` inserta en cada HTML una `<meta>` CSP con el hash SHA-256
  de cada script en línea de ese archivo (Angular genera el contrato de reproducción de eventos
  y el script de arranque de la hidratación). Lo que una `<meta>` no admite, como
  `frame-ancestors`, va como cabecera en `vercel.json`.
- **Sin CSS crítico en línea** (`inlineCritical: false` en `angular.json`): agrega un manejador
  `onload` en línea que no se puede autorizar con hashes.
- **Estilos con `'unsafe-inline'`.** Angular inserta estilos al crear componentes en el navegador;
  con hashes quedarían bloqueados. Los scripts nunca llevan `'unsafe-inline'` ni `'unsafe-eval'`.
- **Trusted Types** con la política `angular`.
- **`base-uri 'self'`** y no `'none'`: el HTML usa `<base href="/">` con rutas relativas, y sin
  ese `<base>` la versión `/es/` no encontraría sus scripts ni sus imágenes.
- **Google Fonts** está permitido en la CSP solo mientras el diseño use Inter y Source Serif 4.
- Cabeceras: HSTS, `nosniff`, `X-Frame-Options`, `Referrer-Policy` y `Permissions-Policy`.

### Dependencias fijadas con `overrides`

`npm audit --audit-level=high` corre en el CI y no admite vulnerabilidades altas ni críticas. JSON no admite comentarios,
así que el motivo de cada entrada de `overrides` en `package.json` está aquí:

- **`tar` 8.1.2:** corrige avisos de symlinks y de cabeceras PAX en `pacote`, que usa el Angular CLI.
- **`vitest` 5.1.2:** la 3.x depende de un `tinypool` vulnerable, y `@angular/build` solo declara
  un peer opcional sobre `^3` que Angular no usa, porque las pruebas de Angular corren en Karma.

### Enlaces viejos

- `vercel.json` redirige `/portfolio/*` a la misma ruta sin el prefijo (308): hay CVs enviados
  con esos enlaces. Las rutas sin extensión reciben la barra final (`/es` a `/es/`), que es la
  forma que ya conoce Google.
- `vercel.json` usa `routes` y no `redirects`/`headers`/`trailingSlash`: aunque diga
  `"framework": null`, el builder de Vercel detecta Angular y agrega al final un fallback
  `/(.*) -> /index.html`. Con ese fallback cualquier URL inexistente devolvía la portada con 200
  (un 404 falso para Google) y `/portfolio/` y `/portfolio/es/` nunca llegaban a redirigir.
  Solo con `routes` se puede poner antes un 404 explícito. `scripts/vercel-routes.spec.ts`
  simula las reglas para vigilarlo.
- `dayancabrera2003.github.io` publica solo `legacy-redirect/index.html` (como portada y como
  404), que manda cada ruta a la misma ruta del dominio nuevo. Se publica a mano con el workflow
  `pages-redirect.yml`.

### Dominio

El dominio está en `src/app/core/config/site.ts`. Los archivos estáticos que no pueden importarlo
(`src/index.html`, `src/sitemap.xml`, `src/robots.txt`, `legacy-redirect/index.html`) los vigila
`scripts/site-url.spec.ts`: si cambia el dominio, hay que actualizarlos todos.
