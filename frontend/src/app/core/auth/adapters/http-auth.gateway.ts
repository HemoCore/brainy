import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../../shared/adapters/api-url';
import { fromHttp } from '../../shared/adapters/http-error';
import { Account } from '../models/account';
import { Credentials } from '../models/credentials';
import { Registration } from '../models/registration';
import { Session } from '../models/session';
import { AuthGateway } from '../ports/auth.gateway';

@Injectable()
export class HttpAuthGateway extends AuthGateway {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);

  register(registration: Registration): Promise<Account> {
    return fromHttp(this.http.post<Account>(`${this.apiUrl}/auth/register`, registration));
  }

  /** The API also returns expiresAt: not needed, an expired token is detected by its 401. */
  async logIn(credentials: Credentials): Promise<Session> {
    const { token, user } = await fromHttp(
      this.http.post<Session>(`${this.apiUrl}/auth/login`, credentials)
    );
    return { token, user };
  }
}
