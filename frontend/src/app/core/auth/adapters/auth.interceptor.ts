import { inject } from '@angular/core';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { API_URL } from '../../shared/adapters/api-url';
import { CurrentSession } from '../current-session';

/**
 * Sends the token with every API call, and goes back to the login page when the API refuses it.
 * /auth/** is left alone: it is public, and a 401 there means "wrong password".
 */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const session = inject(CurrentSession);
  const router = inject(Router);
  const apiUrl = inject(API_URL);

  // Never send the token to another server.
  if (!request.url.startsWith(`${apiUrl}/`) || request.url.startsWith(`${apiUrl}/auth/`)) {
    return next(request);
  }

  const token = session.token();
  const authorized =
    token === null ? request : request.clone({ setHeaders: { Authorization: `Bearer ${token}` } });

  return next(authorized).pipe(
    tap({
      error: (error: unknown) => {
        const refused = error instanceof HttpErrorResponse && error.status === 401;
        // A late answer to an old token must not close a session opened since.
        if (refused && session.token() === token) {
          session.expire();
          void router.navigateByUrl('/login');
        }
      }
    })
  );
};
