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
npm run e2e          # Playwright sobre el build: carga sin violaciones de CSP y accesibilidad con axe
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

### Reacciones a ataques

Es teatro, no seguridad: la protección real es la CSP, Trusted Types, que nada se evalúe y los
límites de `/api/ask`. `src/app/core/security/attack-patterns.ts` busca la sintaxis de un payload
(`<script`, `on…=`, `javascript:`, `' OR 1=1`, `UNION SELECT`, `../../`, `{{7*7}}` e inyección de
prompt), nunca el tema: una pregunta sobre XSS no dispara nada. Los mismos patrones usa
`/api/ask`.

| Dónde | Qué pasa |
|---|---|
| Terminal | Calavera; la línea no se ejecuta ni se envía. Queda `// … Fue solo un efecto` |
| URL (`?q=<script>`) | Calavera al hidratar; el payload se quita de la barra con `replaceState` |
| `/api/ask` responde `injection` | Rechazo de Muninn y después la calavera |
| Ataques repetidos | Ojo rojo; 3 cuervos al segundo, 5 al tercero |
| F12, Ctrl+Shift+I, Ctrl+U | Un aviso en la terminal por visita, sin bloquear la tecla |
| Consola | La calavera y una pista |
| `/.env`, `/wp-admin`, `/.git/*`… | `public/trap.html` con 404 y `noindex` |
| `curl` a `/api` | La calavera en texto plano |
| `curl` a `/` | `curl.txt`, una tarjeta generada en el build desde el contenido |

Nunca se muestra ni se guarda la IP. El único dato que queda es el contador de intentos de
`portfolio.crow`, y solo si el visitante aceptó la memoria del cuervo. Con movimiento reducido no
hay temblor, ni animación, ni cuervos nuevos: solo cambia el color del ojo.

### `./ask` y `/api`

`./ask <pregunta>` responde sobre el CV con modelos gratuitos de OpenRouter. Hay dos funciones de
Vercel: `api/ask.ts` y `api/live.ts`. Son solo puntos de entrada; la lógica y sus pruebas están en
`server/` (Vercel convierte en función cada archivo de `api/`). Compilan con `api/tsconfig.json`
como CommonJS y comparten con la app lo que está en `src/app/core/` (contenido, contrato,
`cv-context` y patrones de inyección). `server/config.ts` es el único archivo que lee variables
de entorno.

Cómo se responde una pregunta, en orden (corta en el primer fallo):

1. Interruptor: `ASK_ENABLED`, la clave `<entorno>:ask:off` en Redis, y que existan la clave de
   OpenRouter y Redis. Si no, "mantenimiento".
2. Transporte: POST, `application/json`, cuerpo de hasta 2 KB y `Origin` del propio sitio. Si no,
   una calavera en texto plano.
3. Esquema: `{ pregunta, idioma }`, pregunta de 1 a 300 caracteres.
4. Límites de la IP: 3 por día, 20 s entre preguntas y una en curso. La IP no se guarda: se
   cifra (HMAC-SHA256) con una sal aleatoria que cambia cada día y vive solo en Redis.
5. Patrones de inyección (`src/app/core/security/injection-patterns.ts`).
6. Tope global: 15 preguntas por día entre todos (día de Asunción).
7. **Huginn** (`server/ask/huginn.ts`) redacta: prueba la cadena de modelos con 8 s por modelo,
   3 intentos y 20 s en total. El mensaje de sistema se arma con `cv-context`, los fragmentos del
   CV que salen del mismo contenido del sitio.
8. **Muninn** (`server/ask/muninn.ts`) verifica: JSON estricto, citas que existen, cifras que
   están en el CV y un filtro de salida (sin enlaces ni HTML). Si algo falla, "eso no está en mi CV".

Si todos los modelos fallan, la pregunta no se cuenta. Si Redis no responde, se rechaza todo
(falla cerrado). Los registros llevan tipo de resultado, modelo, latencia y 8 caracteres del hash
de la IP; nunca la pregunta ni la IP.

No hay verificación anti-bots en el navegador (se probó Vercel BotID y se descartó): su script
ofuscado asigna `innerHTML` sin política y Trusted Types lo bloquea, lo que rompía `./ask`.
Abrir una política `default` para él habría debilitado la CSP, así que la defensa contra abuso son
los límites por IP y el tope global.

`/api/live` devuelve el último push público (`{ repo, fecha }`, sin mensajes de commit) para
`last_push` en `dayan.ts`, con 10 minutos de caché en la CDN. Si falla, el editor muestra `null`.

## Despliegue

Vercel construye y publica cada push a `main` según `vercel.json`. El CI de GitHub
(`.github/workflows/ci.yml`) corre las pruebas, `npm audit`, el build, las pruebas E2E y gitleaks, pero no despliega.

### Variables de entorno

Están documentadas en `.env.example` y se cargan en Vercel (Project Settings → Environment
Variables), nunca en el repositorio. En local no hacen falta: las pruebas usan un Redis en
memoria y modelos falsos, y el CI no tiene secretos.

| Variable | Dónde | Para qué |
|---|---|---|
| `OPENROUTER_API_KEY` | Production, sensible | Clave dedicada con límite de crédito bajo |
| `ASK_ENABLED` | opcional | `false` apaga `./ask` (necesita Redeploy) |
| `ASK_MODELS` | opcional | Cadena de modelos separada por comas |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Production y Preview | Upstash Redis (los crea la integración) |
| `GITHUB_TOKEN` | opcional | Token sin permisos para `/api/live` |

Production y Preview comparten la base de Redis, pero cada entorno usa su propio prefijo de
claves (`production:`, `preview:`): una vista previa no gasta la cuota real, y como no tiene la
clave de OpenRouter, ahí `./ask` responde "mantenimiento".

### Apagar `./ask`

- **Al instante, sin desplegar:** en la consola de Upstash (Data Browser o CLI),
  `SET production:ask:off 1`. Para volver a encenderlo, `DEL production:ask:off`.
- **Por variable:** `ASK_ENABLED=false` en Vercel y Redeploy (Vercel lee las variables al
  desplegar).

Los topes (15 por día, 3 por IP) están en `server/ask/limits.ts`; cambiarlos es un commit.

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
- **`/api/ask` y `/api/live`** solo aceptan lo que manda la propia página (método, tipo, tamaño y
  origen); al resto le responden texto plano. La respuesta del modelo se pinta siempre como texto.
  `connect-src 'self'` ya cubre los `fetch` al mismo dominio.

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
