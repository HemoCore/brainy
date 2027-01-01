import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { CurrentSession } from '../current-session';
import { Role } from '../models/account';

/** Page open to every logged-in user: a refused visitor is sent there. */
const HOME_URL = '/catalog';
const LOGIN_URL = '/login';

/*
 * These guards only choose what the front-end shows: the session is editable in the browser,
 * so the data itself is protected by the back-end (401 and 403).
 */

/** Every logged-in user, whatever the role. */
export const loggedIn: CanActivateFn = () =>
  inject(CurrentSession).user() !== null || inject(Router).parseUrl(LOGIN_URL);

/** Login and registration: useless once logged in. */
export const loggedOut: CanActivateFn = () =>
  inject(CurrentSession).user() === null || inject(Router).parseUrl(HOME_URL);

/** Only the given roles; the others go back to the home page. */
export function hasRole(...roles: Role[]): CanActivateFn {
  return () => {
    const user = inject(CurrentSession).user();
    if (user === null) {
      return inject(Router).parseUrl(LOGIN_URL);
    }
    return roles.includes(user.role) || inject(Router).parseUrl(HOME_URL);
  };
}
