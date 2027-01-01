import { Injectable, inject } from '@angular/core';
import { CurrentSession } from '../current-session';

@Injectable({ providedIn: 'root' })
export class LogOut {
  private readonly session = inject(CurrentSession);

  /** The API keeps no session: forgetting the token is enough. */
  execute(): void {
    this.session.end();
  }
}
