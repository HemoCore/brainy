import { Account } from '../models/account';
import { Credentials } from '../models/credentials';
import { Registration } from '../models/registration';
import { Session } from '../models/session';

/** Accounts and login. Implementations reject with an AppError. */
export abstract class AuthGateway {
  /** Rejects with 'conflict' when the email is already used. */
  abstract register(registration: Registration): Promise<Account>;

  /** Rejects with 'unauthorized' when the email or the password is wrong. */
  abstract logIn(credentials: Credentials): Promise<Session>;
}
