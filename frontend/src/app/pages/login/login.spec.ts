import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { FakeAuthGateway } from '../../core/auth/adapters/fake-auth.gateway';
import { FakeSessionStorage } from '../../core/auth/adapters/fake-session.storage';
import { CurrentSession } from '../../core/auth/current-session';
import { AuthGateway } from '../../core/auth/ports/auth.gateway';
import { SessionStorage } from '../../core/auth/ports/session.storage';
import { LoginPage } from './login';

@Component({ template: '' })
class EmptyPage {}

describe('LoginPage', () => {
  let auth: FakeAuthGateway;
  let storage: FakeSessionStorage;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', component: EmptyPage }]),
        { provide: AuthGateway, useClass: FakeAuthGateway },
        { provide: SessionStorage, useClass: FakeSessionStorage }
      ]
    });
    auth = TestBed.inject(AuthGateway) as FakeAuthGateway;
    storage = TestBed.inject(SessionStorage) as FakeSessionStorage;
  });

  async function render() {
    const fixture = TestBed.createComponent(LoginPage);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    return {
      element,
      fill: (id: string, value: string) => {
        const input = element.querySelector<HTMLInputElement>(`#${id}`)!;
        input.value = value;
        input.dispatchEvent(new Event('input'));
      },
      submit: async () => {
        element.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
        await fixture.whenStable();
      }
    };
  }

  it('opens the session and shows the catalog', async () => {
    const page = await render();
    page.fill('email', 'lina@example.org');
    page.fill('password', 'lina-password');
    await page.submit();

    expect(storage.session?.token).toBe('token-1');
    expect(TestBed.inject(CurrentSession).user()?.firstName).toBe('Lina');
    expect(TestBed.inject(Router).url).toBe('/catalog');
  });

  it('asks for the missing fields without calling the API', async () => {
    auth.logInFailure = { kind: 'network' };
    const page = await render();
    await page.submit();

    expect(page.element.querySelector('#email-error')?.textContent).toContain('Indique ton email');
    expect(page.element.querySelector('#password-error')?.textContent).toContain('Indique ton mot de passe');
    expect(page.element.querySelector('.failure')).toBeNull();
  });

  it('reports wrong credentials', async () => {
    const page = await render();
    page.fill('email', 'lina@example.org');
    page.fill('password', 'wrong');
    await page.submit();

    expect(page.element.querySelector('.failure')?.textContent).toBe('Email ou mot de passe incorrect');
    expect(storage.session).toBeNull();
  });

  it('can be sent again unchanged after a network failure', async () => {
    auth.logInFailure = { kind: 'network' };
    const page = await render();
    page.fill('email', 'lina@example.org');
    page.fill('password', 'lina-password');
    await page.submit();
    expect(page.element.querySelector('.failure')?.textContent).toContain('La connexion a échoué');

    auth.logInFailure = null;
    await page.submit();
    expect(storage.session?.token).toBe('token-1');
  });

  it('explains why an expired session came back here', async () => {
    const session = TestBed.inject(CurrentSession);
    session.start(await auth.logIn({ email: 'lina@example.org', password: 'lina-password' }));
    session.expire();
    const page = await render();

    expect(page.element.querySelector('.notice')?.textContent).toContain('Ta session a expiré');
  });
});
