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

## Diseño

El sitio es un editor de código: el perfil está declarado como código en cinco archivos
(`dayan.ts`, `work.ts`, `experience.ts`, `principles.md`, `contact.json`). Ninguno se escribe a
mano: los genera `src/app/ide/code-model/` desde `src/app/core/content/content.{es,en}.ts`, que
sigue siendo el único lugar donde vive el contenido. Todos los archivos van en el HTML
prerenderizado (los que no están abiertos, con `hidden`), así el sitio se lee completo sin
JavaScript y Google lo indexa entero.

### Fuente

`public/fonts/` lleva JetBrains Mono recortada a los caracteres del sitio y sin ligaduras (una
ligadura en `->` o `==` descuadra el arte ASCII). Se generó una vez con fonttools:

    pyftsubset JetBrainsMonoNerdFontMono-Regular.ttf --unicodes="U+0020-007E,U+00A0-00FF,U+0152-0153,U+2013-2014,U+2018-201E,U+2022,U+2026,U+2190-2193,U+2212,U+2264-2265,U+2500-259F,U+25B2,U+25B6,U+25CF,U+2630,U+266A,U+2713-2714,U+2717" \
      --layout-features='' --flavor=woff2 --output-file=public/fonts/port-mono-regular.woff2

Lo mismo con `Bold`. Al cambiar la lista de caracteres se regeneran los dos pesos y se revisa
el arte ASCII renderizado.

### Favicon

`public/favicon.svg` es un cuervo de 16×16 en pixel art (apellido Corvo: cuervo). El `.ico` se
genera desde el SVG con `rsvg-convert` (16, 32 y 48 px) y ImageMagick.

### Terminal

Abajo del editor hay una terminal con una tabla cerrada de comandos (`src/app/ide/terminal/commands/`,
un archivo por comando, listados en `registry.ts`). Nada de lo escrito se evalúa: la entrada se
corta a 300 caracteres, se compara con nombres fijos y se muestra siempre como texto. Los textos
están en `src/app/core/content/terminal-text.{es,en}.ts`.

La cara de `./whoami` está en `src/app/ide/ascii/face.data.ts`: arte ASCII generado una vez desde
`src/assets/dayan-240.webp` y validado renderizado con la fuente propia. El navegador solo la anima.

Lo que el sitio guarda en `localStorage` (nada sale del navegador):

| Clave | Qué | Cuándo |
|---|---|---|
| `portfolio.lang` | idioma elegido | al tocar ES o EN |
| `portfolio.sound` | sonido activado o no | al tocar el botón de sonido |
| `portfolio.nest` | comandos escondidos encontrados | al encontrar uno |
| `portfolio.crow` | última visita, último archivo, intentos | solo si el visitante acepta |

`./forget` borra el nido y la memoria del cuervo.

En `sessionStorage` solo quedan marcas de la visita en curso, que se borran al cerrar la pestaña:
`portfolio.typed` (ya se vio el tecleo) y `portfolio.crow.asked` (ya se hizo la pregunta del cuervo).

### Efectos

Los efectos viven en `src/app/ide/effects/` (el linter en `src/app/ide/editor/lint/` y la paleta
en `src/app/ide/palette/`). Los componentes los piden y los leen en `EffectsService`, nunca en
cada implementación, y nada arranca hasta después de hidratar: el HTML prerenderizado siempre
trae el código completo y sin clases de efectos.

| Efecto | Qué hace | Con movimiento reducido |
|---|---|---|
| Tecleo | El archivo se escribe solo: largo la primera vez en la sesión, rápido al cambiar de archivo o de idioma. Cualquier tecla o clic lo salta. Solo oculta con CSS; el texto nunca sale del DOM | No ocurre |
| Glitch | Cortes, desplazamiento y separación rojo y blanco en cada transición, menos de 400 ms | No ocurre |
| Linterna | Campo de caracteres tenues detrás del editor, visible alrededor del puntero | No ocurre |
| Cursor fantasma | "dayan" edita `coffee_today` cada 6,5 s con `dayan.ts` abierto | No ocurre |
| `corvus-lint` | Más de 4 cafés subraya el valor y suma en PROBLEMAS; celebra que la seguridad va primero | Igual |
| Salvapantallas | Tras 30 s sin interacción la pantalla se disuelve y la cara flota; cualquier tecla lo cierra | No ocurre |
| Sonido | Sintetizado con Web Audio, sin archivos. Apagado por defecto | Igual |
| Paleta | Ctrl+K o Cmd+K (o el botón de la barra de estado): archivos, símbolos, comandos, idioma y CV | Igual |
| Cuervo | Posado sobre la barra de estado; parpadea y mira a la terminal cuando se escribe | Cuadro fijo |

Ningún efecto usa `innerHTML` ni estilos o scripts en línea nuevos: tocan el DOM con clases,
variables CSS y `textContent`, así que la CSP no cambia. `e2e/csp.spec.ts` abre la paleta, los
problemas y el salvapantallas para comprobarlo.

El tecleo anota en `sessionStorage` (`portfolio.typed`) que ya se vio, para no repetirlo al
recargar; se borra al cerrar la pestaña. El arte del cuervo (`crow-art.ts`) se validó renderizado
con la fuente propia, igual que la cara.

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
- **Fuentes solo del propio dominio** (`font-src 'self'`): la fuente es JetBrains Mono (OFL),
  autoalojada en `public/fonts/` con el nombre de familia `PortMono`.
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
