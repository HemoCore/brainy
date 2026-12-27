import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

import { routes } from './app.routes';
import { CatalogGateway } from './core/catalog/ports/catalog.gateway';
import { HttpCatalogGateway } from './core/catalog/adapters/http-catalog.gateway';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(),

    // Ports → adapters
    { provide: CatalogGateway, useClass: HttpCatalogGateway }
  ]
};