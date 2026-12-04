import { applyCspToDir } from './csp/apply-csp';

// Se ejecuta después de `ng build` (ver el script "build" de package.json).
// Recibe la carpeta de salida como argumento para no atar el script a la estructura de Angular.
// Va dentro de una función y no con await de nivel superior porque el paquete no es "type": "module"
// y tsx compila este archivo como CommonJS, donde ese await no existe.
async function main(): Promise<void> {
  const dir = process.argv[2];
  if (!dir) {
    console.error('Uso: tsx scripts/csp-hashes.ts <carpeta-de-salida>');
    process.exit(1);
  }
  try {
    const files = await applyCspToDir(dir);
    console.log(`CSP aplicada a ${files.length} archivos HTML en ${dir}.`);
  } catch (error) {
    // Si falla, el build tiene que fallar: desplegar sin CSP no es una opción.
    console.error('No se pudo aplicar la CSP:', error);
    process.exit(1);
  }
}

void main();
