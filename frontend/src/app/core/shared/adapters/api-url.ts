import { InjectionToken } from '@angular/core';

/** Base URL of the back-end API; override it with { provide: API_URL, useValue: … }. */
export const API_URL = new InjectionToken<string>('API_URL', {
  providedIn: 'root',
  factory: () => 'http://localhost:8080/api'
});