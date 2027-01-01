import { Injectable, computed, inject, signal } from '@angular/core';
import { Session } from './models/session';
import { SessionStorage } from './ports/session.storage';

/** Who is logged in: single source of truth for the pages, the menu and the interceptor. */
@Injectable({ providedIn: 'root' })
export class CurrentSession {
  private readonly storage = inject(SessionStorage);

  private readonly session = signal<Session | null>(this.storage.load());
  readonly user = computed(() => this.session()?.user ?? null);
  readonly token = computed(() => this.session()?.token ?? null);

  private readonly expiredState = signal(false);
  /** True when the API refused the token, until the next login or logout. */
  readonly expired = this.expiredState.asReadonly();

  start(session: Session): void {
    this.storage.save(session);
    this.session.set(session);
    this.expiredState.set(false);
  }

  end(): void {
    this.storage.clear();
    this.session.set(null);
    this.expiredState.set(false);
  }

  /** The API no longer accepts the token. Without a session, there is nothing to expire. */
  expire(): void {
    const wasLoggedIn = this.session() !== null;
    this.end();
    this.expiredState.set(wasLoggedIn);
  }
}
