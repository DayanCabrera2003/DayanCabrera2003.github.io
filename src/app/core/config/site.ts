/**
 * URL pública del sitio, sin barra final. Es la única fuente del dominio en el código:
 * canónicas, Open Graph y alternativas de idioma salen de aquí. Los archivos estáticos que no
 * pueden importarla (index.html, sitemap.xml, robots.txt, legacy-redirect) los vigila
 * scripts/site-url.spec.ts, que falla si alguno usa otro dominio.
 */
export const SITE_URL = 'https://dayancabrera2003.github.io';
