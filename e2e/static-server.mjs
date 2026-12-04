import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';

// Servidor estático mínimo para las pruebas E2E. Sirve la carpeta del build igual que Vercel
// en lo que importa aquí: /ruta/ responde con /ruta/index.html. No aplica las cabeceras de
// vercel.json; la CSP que se prueba es la <meta> que lleva cada HTML.
const [root = 'dist/portfolio/browser', port = '4300'] = process.argv.slice(2);
const base = resolve(root);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};

createServer((req, res) => {
  let path;
  try {
    path = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
  } catch {
    // Una URL mal codificada (por ejemplo /%E0%A4%A) no debe tumbar el servidor de pruebas.
    res.writeHead(400).end('URL inválida');
    return;
  }
  let file = normalize(join(base, path));
  // Impide salir de la carpeta del build con rutas como /../../etc/passwd. Se compara con el
  // separador al final para que una carpeta hermana (browser2) no pase por prefijo.
  if (file !== base && !file.startsWith(base + sep)) {
    res.writeHead(403).end();
    return;
  }
  try {
    if (statSync(file).isDirectory()) file = join(file, 'index.html');
    statSync(file);
  } catch {
    res.writeHead(404).end('No encontrado');
    return;
  }
  res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
}).listen(Number(port), '127.0.0.1');
