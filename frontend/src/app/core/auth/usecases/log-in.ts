import { Injectable, inject } from '@angular/core';
import { Result, ok, toResult } from '../../shared/result';
import { CurrentSession } from '../current-session';
import { Account } from '../models/account';
import { Credentials } from '../models/credentials';
import { AuthGateway } from '../ports/auth.gateway';

@Injectable({ providedIn: 'root' })
export class LogIn {
  private readonly gateway = inject(AuthGateway);
  private readonly session = inject(CurrentSession);

  /** Opens the session and returns the logged-in user. */
  async execute(credentials: Credentials): Promise<Result<Account>> {
    const result = await toResult(this.gateway.logIn(credentials));
    if (!result.ok) {
      return result;
    }
    this.session.start(result.value);
    return ok(result.value.user);
  }
}
