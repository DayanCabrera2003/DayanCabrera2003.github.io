import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Title } from '@angular/platform-browser';
import { routes } from './app.routes';
import { LANG_URL } from './core/seo/seo.service';

describe('Portafolio', () => {
  beforeEach(() => {
    // Se fija la preferencia en inglés para que la portada no redirija según el navegador de pruebas.
    localStorage.setItem('portfolio.lang', 'en');
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });

  it('pinta el IDE en inglés con el nombre en el h1 y cinco pestañas', async () => {
    const harness = await RouterTestingHarness.create('/');
    const el = harness.routeNativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toContain('Dayan Cabrera Corvo');
    expect(el.querySelectorAll('.tabs [role="tab"]').length).toBe(5);
    expect(el.querySelector('[role="tab"][aria-selected="true"]')?.textContent).toBe('dayan.ts');
    expect(TestBed.inject(Title).getTitle()).toContain('AI & Full-Stack Engineer');
  });

  it('sirve /es con el contenido en español y su canónica', async () => {
    const harness = await RouterTestingHarness.create('/es');
    const el = harness.routeNativeElement as HTMLElement;
    expect(el.textContent).toContain('Construyo sistemas de IA');
    expect(el.textContent).toContain('Non est ad astra mollis e terris via');
    expect(TestBed.inject(Title).getTitle()).toContain('Ingeniero de IA');
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(LANG_URL.es);
  });

  it('lleva todos los archivos en el HTML aunque solo uno esté visible', async () => {
    const harness = await RouterTestingHarness.create('/');
    const el = harness.routeNativeElement as HTMLElement;
    expect(el.querySelectorAll('#editor [role="tabpanel"]').length).toBe(5);
    expect(el.querySelectorAll('#editor [role="tabpanel"]:not([hidden])').length).toBe(1);
    expect(el.textContent).toContain('export const IMMUNA: CaseStudy');
    expect(el.textContent).toContain('dayancorvo@gmail.com');
  });

  it('muestra la terminal con su entrada', async () => {
    const harness = await RouterTestingHarness.create('/');
    const el = harness.routeNativeElement as HTMLElement;
    expect(el.querySelector('#term-input')).not.toBeNull();
  });

  it('ir a la definición desde dayan.ts abre work.ts', async () => {
    const harness = await RouterTestingHarness.create('/');
    const el = harness.routeNativeElement as HTMLElement;
    el.querySelector<HTMLButtonElement>('#panel-dayan-ts button.tk--ref')!.click();
    harness.detectChanges();
    expect(el.querySelector('[role="tab"][aria-selected="true"]')?.textContent).toBe('work.ts');
    expect(el.querySelector('#panel-work-ts')?.hasAttribute('hidden')).toBeFalse();
  });

  it('el panel inferior tiene las pestañas TERMINAL y PROBLEMS', async () => {
    const harness = await RouterTestingHarness.create('/');
    const el = harness.routeNativeElement as HTMLElement;
    const tabs = [...el.querySelectorAll('.bottom__tabs [role="tab"]')].map((t) => t.textContent?.trim());
    expect(tabs).toEqual(['TERMINAL', 'PROBLEMS 0']);
  });

  it('la barra de estado lleva el sonido apagado, el acceso a la paleta y el cuervo', async () => {
    const harness = await RouterTestingHarness.create('/');
    const el = harness.routeNativeElement as HTMLElement;
    expect(el.querySelector('.status__sound')?.getAttribute('aria-pressed')).toBe('false');
    expect(el.querySelector('.status__sound')?.textContent).toContain('sound: off');
    expect(el.querySelector('.status__palette')?.textContent).toBe('Ctrl+K');
    expect(el.querySelector('app-status-crow .crow')).not.toBeNull();
  });
});
