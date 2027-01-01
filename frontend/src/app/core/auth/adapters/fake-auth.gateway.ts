import { Injectable } from '@angular/core';
import { AppError } from '../../shared/result';
import { Account } from '../models/account';
import { Credentials } from '../models/credentials';
import { Registration } from '../models/registration';
import { Session } from '../models/session';
import { AuthGateway } from '../ports/auth.gateway';

/** In-memory accounts for tests and demos; set a failure to simulate an error. */
@Injectable()
export class FakeAuthGateway extends AuthGateway {
  readonly accounts: (Account & { password: string })[] = [
    {
      id: 1,
      firstName: 'Lina',
      lastName: 'Martin',
      email: 'lina@example.org',
      role: 'LEARNER',
      password: 'lina-password'
    }
  ];

  registerFailure: AppError | null = null;
  logInFailure: AppError | null = null;

  async register({ password, ...profile }: Registration): Promise<Account> {
    if (this.registerFailure !== null) {
      throw this.registerFailure;
    }
    if (this.accounts.some((account) => account.email === profile.email)) {
      throw { kind: 'conflict' } satisfies AppError;
    }
    const account: Account = { id: this.accounts.length + 1, ...profile };
    this.accounts.push({ ...account, password });
    return account;
  }

  async logIn({ email, password }: Credentials): Promise<Session> {
    if (this.logInFailure !== null) {
      throw this.logInFailure;
    }
    const found = this.accounts.find(
      (account) => account.email === email && account.password === password
    );
    if (found === undefined) {
      throw { kind: 'unauthorized' } satisfies AppError;
    }
    const { password: _, ...user } = found;
    return { token: `token-${user.id}`, user };
  }
}
