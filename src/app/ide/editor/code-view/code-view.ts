import { Component, ElementRef, afterRenderEffect, computed, inject, input } from '@angular/core';
import { I18nService } from '../../../core/i18n/i18n.service';
import { CodeFile, LiveKey, Token, fileSlug } from '../../code-model/tokens';
import { SymbolInfo } from '../../code-model/workspace';
import { EffectsService } from '../../effects/effects.service';
import { LastPushService } from '../../live/last-push.service';
import { LiveValuesService } from '../../live/live-values.service';
import { relativeTime } from '../../live/relative-time';
import { EditorStateService } from '../editor-state.service';
import { LintService } from '../lint/lint.service';

// Ancho máximo de la tarjeta de hover (ver hover-card.scss), para no salirse del editor.
const HOVER_WIDTH = 380;

/**
 * Pinta un archivo del editor: líneas numeradas, tokens, enlaces, valores vivos y hover. Mientras
 * se teclea, oculta con clases lo que aún no se escribió; el texto completo siempre está en el DOM.
 */
@Component({
  selector: 'app-code-view',
  standalone: true,
  templateUrl: './code-view.html',
  styleUrl: './code-view.scss',
})
export class CodeViewComponent {
  readonly file = input.required<CodeFile>();
  readonly symbols = input.required<Record<string, SymbolInfo>>();
  readonly active = input(false);

  protected readonly state = inject(EditorStateService);
  protected readonly i18n = inject(I18nService);
  private readonly live = inject(LiveValuesService);
  private readonly push = inject(LastPushService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly effects = inject(EffectsService);
  protected readonly lint = inject(LintService);

  protected readonly slug = computed(() => fileSlug(this.file().id));
  protected readonly reveal = computed(() => this.effects.revealFor(this.file().id));

  constructor() {
    // Después de ir a una definición: resalta la línea y la lleva a la vista. Corre después de
    // pintar, cuando el archivo ya dejó de estar oculto.
    afterRenderEffect(() => {
      const flash = this.state.flash();
      if (!flash || flash.file !== this.file().id) return;
      const line = this.host.nativeElement.querySelector<HTMLElement>(`[data-line="${flash.line}"]`);
      if (!line) return;
      line.classList.remove('line--flash');
      void line.offsetWidth; // fuerza un reflow para que la animación arranque de nuevo
      line.classList.add('line--flash');
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      line.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
      // Ya aplicado: si no se limpia, al cambiar de idioma las vistas nuevas lo repetirían.
      this.state.flash.set(null);
    });
  }

  protected tokenClass(token: Token): string {
    return `tk tk--${token.kind}`;
  }

  protected liveText(key: LiveKey): string {
    if (key === 'localTime') return `'${this.live.time()}'`;
    if (key === 'push') return this.pushText();
    // Mientras el cursor fantasma borra, el valor queda vacío un instante antes del nuevo.
    if (key === 'coffee') return this.effects.ghostErased() ? '' : String(this.effects.coffee());
    const status = this.i18n.content().ide.status;
    return `'${this.live.asleep() ? status.asleep : status.online}'`;
  }

  /**
   * Texto de last_push: el neutro del prerender mientras no llega, null si /api/live falló, y si
   * no "repo · hace 2 horas". Lee la hora viva para que el tiempo relativo avance solo.
   */
  private pushText(): string {
    const push = this.push.value();
    if (push === undefined) return "'…'";
    if (push === null) return 'null';
    this.live.time();
    return `'${push.repo} · ${relativeTime(push.fecha, new Date(), this.i18n.lang())}'`;
  }

  protected goTo(symbol: string): void {
    const info = this.symbols()[symbol];
    if (info) this.state.goTo(info.file, info.line);
  }

  protected showSymbol(symbol: string, event: Event): void {
    const info = this.symbols()[symbol];
    if (!info) return;
    this.showHover(event, info.signature, info.summary, this.i18n.content().ide.hoverHint);
  }

  protected showNote(token: Token, event: Event): void {
    this.showHover(event, this.i18n.content().ide.motto.source, token.note ?? '');
  }

  /** Tarjeta del aviso del linter sobre coffee_today, con la regla como título. */
  protected showLint(event: Event): void {
    const d = this.lint.caffeine();
    if (!d) return;
    this.showHover(event, `${this.i18n.content().effects.lint.warning}  ${d.rule}`, d.message);
  }

  protected hideHover(): void {
    this.state.hover.set(null);
  }

  protected markCursor(line: number): void {
    this.state.cursor.set({ line: line + 1, col: 1 });
  }

  /**
   * Ubica la tarjeta debajo del elemento, dentro del área del editor y teniendo en cuenta su
   * desplazamiento, porque la tarjeta es hija de esa área y se posiciona respecto de ella.
   */
  private showHover(event: Event, title: string, body: string, hint?: string): void {
    const target = event.currentTarget as HTMLElement;
    const area = this.host.nativeElement.closest<HTMLElement>('.editor') ?? this.host.nativeElement;
    const t = target.getBoundingClientRect();
    const a = area.getBoundingClientRect();
    const left = Math.max(8, Math.min(t.left - a.left, a.width - HOVER_WIDTH - 8));
    const top = t.bottom - a.top + area.scrollTop + 6;
    this.state.hover.set({ title, body, hint, top, left });
  }
}
