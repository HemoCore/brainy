import { Injectable } from '@angular/core';
import { Session } from '../models/session';
import { SessionStorage } from '../ports/session.storage';

/** In-memory session for tests. */
@Injectable()
export class FakeSessionStorage extends SessionStorage {
  session: Session | null = null;

  load(): Session | null {
    return this.session;
  }

  save(session: Session): void {
    this.session = session;
  }

  clear(): void {
    this.session = null;
  }
}
