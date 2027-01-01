import { Injectable } from '@angular/core';
import { Session } from '../models/session';
import { SessionStorage } from '../ports/session.storage';

export const SESSION_KEY = 'brainy.session';

@Injectable()
export class LocalSessionStorage extends SessionStorage {
  /** An unreadable value counts as "not logged in" instead of blocking the application. */
  load(): Session | null {
    try {
      const session = JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null') as Session | null;
      return session?.token && session.user ? session : null;
    } catch {
      return null;
    }
  }

  save(session: Session): void {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  clear(): void {
    localStorage.removeItem(SESSION_KEY);
  }
}
