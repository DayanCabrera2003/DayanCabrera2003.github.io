// Muestra en las páginas estáticas (404 y trampa) la ruta que se pidió. Va como textContent: nunca
// se interpreta como HTML. Es un archivo aparte y no un script en línea para que la CSP lo cubra
// con 'self', sin hashes. Sin JavaScript la página se lee igual, con "…" en lugar de la ruta.
for (const el of document.querySelectorAll('[data-path]')) {
  el.textContent = location.pathname.slice(0, 80);
}
