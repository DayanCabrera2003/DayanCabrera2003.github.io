import { DOCUMENT, Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * Efectos del navegador que piden los comandos: descargar el CV y abrir el correo. Viven aparte
 * del servicio de la terminal para que este solo gestione líneas e historial, y para poder
 * sustituirlos en las pruebas sin descargar ni navegar de verdad. En el prerender no hacen nada.
 */
@Injectable({ providedIn: 'root' })
export class TerminalActionsService {
  private readonly doc = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  /** Descarga un archivo del propio sitio. Recibe la ruta; el nombre sale de su último tramo. */
  download(href: string): void {
    if (!this.browser) return;
    const a = this.doc.createElement('a');
    a.href = href;
    a.download = href.split('/').pop() ?? 'cv.pdf';
    a.click();
  }

  /** Abre el cliente de correo. El asunto se codifica porque puede llevar espacios y tildes. */
  openMail(email: string, subject: string): void {
    if (!this.browser) return;
    this.doc.defaultView?.location.assign(`mailto:${email}?subject=${encodeURIComponent(subject)}`);
  }
}
