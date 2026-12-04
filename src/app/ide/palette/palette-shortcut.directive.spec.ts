import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PaletteShortcutDirective } from './palette-shortcut.directive';
import { PaletteService } from './palette.service';

@Component({ standalone: true, imports: [PaletteShortcutDirective], template: '<div appPaletteShortcut></div>' })
class HostComponent {}

describe('PaletteShortcutDirective', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  it('Ctrl+K y Cmd+K abren y cierran la paleta y anulan el atajo del navegador', () => {
    TestBed.createComponent(HostComponent).detectChanges();
    const palette = TestBed.inject(PaletteService);
    const ctrlK = new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, cancelable: true });
    document.dispatchEvent(ctrlK);
    expect(palette.isOpen()).toBeTrue();
    expect(ctrlK.defaultPrevented).toBeTrue();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'K', metaKey: true }));
    expect(palette.isOpen()).toBeFalse();
  });

  it('una k sola no hace nada', () => {
    TestBed.createComponent(HostComponent).detectChanges();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k' }));
    expect(TestBed.inject(PaletteService).isOpen()).toBeFalse();
  });
});
