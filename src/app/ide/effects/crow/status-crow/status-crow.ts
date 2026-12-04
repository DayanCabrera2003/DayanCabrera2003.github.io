import { Component, computed, inject } from '@angular/core';
import { CrowService } from '../crow.service';
import { crowRows } from '../crow-art';

/** El cuervo (o los cuervos) posado sobre la barra de estado. Decoración: aria-hidden. */
@Component({
  selector: 'app-status-crow',
  standalone: true,
  templateUrl: './status-crow.html',
  styleUrl: './status-crow.scss',
})
export class StatusCrowComponent {
  protected readonly crow = inject(CrowService);
  protected readonly rows = computed(() => crowRows(this.crow.pose(), this.crow.blinking()));
  protected readonly birds = computed(() => Array.from({ length: this.crow.flock() }, (_, i) => i));
}
