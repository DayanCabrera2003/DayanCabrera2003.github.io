import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app';
import { startBotGuard } from './app/core/startup/bot-guard';
import { installDefaultTrustedTypesPolicy } from './app/core/startup/trusted-types';

// Primero la política de Trusted Types y después BotID, que la necesita para cargar su script.
// Los dos van antes de Angular para que la primera pregunta de ./ask ya salga protegida.
installDefaultTrustedTypesPolicy();
startBotGuard();

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));
