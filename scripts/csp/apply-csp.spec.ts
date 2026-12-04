import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { applyCspToDir } from './apply-csp';
import { cspHash } from './hash';

describe('applyCspToDir', () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'csp-'));
    await mkdir(join(dir, 'es'));
    await writeFile(
      join(dir, 'index.html'),
      '<head><meta charset="utf-8"><script>en()</script></head>',
    );
    await writeFile(
      join(dir, 'es', 'index.html'),
      '<head><meta charset="utf-8"><script>es()</script></head>',
    );
    await writeFile(join(dir, 'main.js'), 'no se toca');
    await writeFile(
      join(dir, 'google0123abcd.html'),
      'google-site-verification: google0123abcd.html',
    );
  });

  afterEach(() => rm(dir, { recursive: true, force: true }));

  it('aplica a cada HTML, en subcarpetas incluidas, el hash de sus propios scripts', async () => {
    const files = await applyCspToDir(dir);
    expect(files.sort()).toEqual([join(dir, 'es', 'index.html'), join(dir, 'index.html')].sort());

    const en = await readFile(join(dir, 'index.html'), 'utf8');
    const es = await readFile(join(dir, 'es', 'index.html'), 'utf8');
    expect(en).toContain(cspHash('en()'));
    expect(en).not.toContain(cspHash('es()'));
    expect(es).toContain(cspHash('es()'));
  });

  it('no modifica archivos que no son HTML', async () => {
    await applyCspToDir(dir);
    expect(await readFile(join(dir, 'main.js'), 'utf8')).toBe('no se toca');
  });

  it('deja intactos los HTML sin <head>, como el archivo de verificación de Google', async () => {
    const files = await applyCspToDir(dir);
    expect(files).not.toContain(join(dir, 'google0123abcd.html'));
    expect(await readFile(join(dir, 'google0123abcd.html'), 'utf8')).toBe(
      'google-site-verification: google0123abcd.html',
    );
  });

  it('falla si un HTML que no es de verificación de Google no tiene <head>', async () => {
    await writeFile(join(dir, 'roto.html'), '<p>sin head</p>');
    await expect(applyCspToDir(dir)).rejects.toThrow(/head/);
  });

  it('falla, nombrando archivo y manejador, si una página tiene un manejador de evento en línea', async () => {
    await writeFile(
      join(dir, 'es', 'index.html'),
      '<head><meta charset="utf-8"></head><body><button onclick="x()">a</button></body>',
    );
    await expect(applyCspToDir(dir)).rejects.toThrow(/es.index\.html.*onclick/);
  });

  it('no modifica ningún archivo si una página posterior falla', async () => {
    const original = await readFile(join(dir, 'index.html'), 'utf8');
    await writeFile(
      join(dir, 'es', 'index.html'),
      '<head><meta charset="utf-8"></head><body><button onclick="x()">a</button></body>',
    );
    await expect(applyCspToDir(dir)).rejects.toThrow(/onclick/);
    expect(await readFile(join(dir, 'index.html'), 'utf8')).toBe(original);
  });

  it('falla si la carpeta no tiene ningún HTML', async () => {
    const empty = await mkdtemp(join(tmpdir(), 'csp-empty-'));
    try {
      await expect(applyCspToDir(empty)).rejects.toThrow(/ningún HTML/);
    } finally {
      // Se limpia aunque la aserción falle para no dejar carpetas temporales sueltas.
      await rm(empty, { recursive: true, force: true });
    }
  });
});
