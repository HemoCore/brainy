import { Injectable, inject } from '@angular/core';
import { Result, toResult } from '../../shared/result';
import { Account } from '../models/account';
import { Registration } from '../models/registration';
import { AuthGateway } from '../ports/auth.gateway';

@Injectable({ providedIn: 'root' })
export class Register {
  private readonly gateway = inject(AuthGateway);

  /** Creates the account, without logging in. */
  execute(registration: Registration): Promise<Result<Account>> {
    return toResult(this.gateway.register(registration));
  }
}
