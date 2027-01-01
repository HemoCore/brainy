import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { API_URL } from '../../shared/adapters/api-url';
import { CurrentSession } from '../current-session';
import { Session } from '../models/session';
import { SessionStorage } from '../ports/session.storage';
import { authInterceptor } from './auth.interceptor';
import { FakeSessionStorage } from './fake-session.storage';

const API = 'http://test/api';
const UNAUTHORIZED = { status: 401, statusText: 'Unauthorized' };

@Component({ template: '' })
class EmptyPage {}

function sessionWith(token: string): Session {
  return {
    token,
    user: { id: 1, firstName: 'Lina', lastName: 'Martin', email: 'lina@example.org', role: 'LEARNER' }
  };
}

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let session: CurrentSession;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', component: EmptyPage }]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: API },
        { provide: SessionStorage, useClass: FakeSessionStorage }
      ]
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    session = TestBed.inject(CurrentSession);
    router = TestBed.inject(Router);
  });

  afterEach(() => httpMock.verify());

  function send(url: string) {
    http.get(url).subscribe({ error: () => undefined });
    return httpMock.expectOne(url);
  }

  async function settle() {
    await TestBed.createComponent(EmptyPage).whenStable();
  }

  it('sends the token with the API calls', () => {
    session.start(sessionWith('abc'));

    expect(send(`${API}/user/goal`).request.headers.get('Authorization')).toBe('Bearer abc');
  });

  it('never sends the token to /auth or to another server', () => {
    session.start(sessionWith('abc'));

    for (const url of [`${API}/auth/login`, 'http://elsewhere/api/user/goal', 'http://test/api-other/x']) {
      expect(send(url).request.headers.has('Authorization')).toBe(false);
    }
  });

  it('sends nothing while nobody is logged in', () => {
    expect(send(`${API}/domains`).request.headers.has('Authorization')).toBe(false);
  });

  it('closes the session and goes to the login page when the token is refused', async () => {
    session.start(sessionWith('old'));
    send(`${API}/user/goal`).flush(null, UNAUTHORIZED);
    await settle();

    expect(session.user()).toBeNull();
    expect(session.expired()).toBe(true);
    expect(router.url).toBe('/login');
  });

  it('goes to the login page without mentioning an expired session when nobody was logged in', async () => {
    send(`${API}/domains`).flush(null, UNAUTHORIZED);
    await settle();

    expect(session.expired()).toBe(false);
    expect(router.url).toBe('/login');
  });

  it('keeps the session on a wrong password or a forbidden page', async () => {
    session.start(sessionWith('abc'));
    send(`${API}/auth/login`).flush(null, UNAUTHORIZED);
    send(`${API}/user/goal`).flush(null, { status: 403, statusText: 'Forbidden' });
    await settle();

    expect(session.token()).toBe('abc');
    expect(router.url).toBe('/');
  });

  it('keeps a new session when a late answer refuses the previous token', () => {
    session.start(sessionWith('old'));
    const late = send(`${API}/user/goal`);
    session.start(sessionWith('new'));
    late.flush(null, UNAUTHORIZED);

    expect(session.token()).toBe('new');
  });
});
