import { TestBed } from '@angular/core/testing';
import { CrowService } from '../crow.service';
import { StatusCrowComponent } from './status-crow';

describe('StatusCrowComponent', () => {
  it('pinta un cuervo, oculto para lectores de pantalla', () => {
    const fixture = TestBed.createComponent(StatusCrowComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.crow').length).toBe(1);
    expect(el.querySelector('.crows')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('pinta la bandada y el ojo rojo cuando se lo piden', () => {
    const crow = TestBed.inject(CrowService);
    const fixture = TestBed.createComponent(StatusCrowComponent);
    crow.flock.set(3);
    crow.alarm.set(true);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.crow').length).toBe(3);
    expect(el.querySelector('.crow__eye--alarm')).not.toBeNull();
  });

  it('mira hacia la terminal con la pose look', () => {
    const crow = TestBed.inject(CrowService);
    const fixture = TestBed.createComponent(StatusCrowComponent);
    crow.pose.set('look');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('.crow--look')).not.toBeNull();
  });
});
