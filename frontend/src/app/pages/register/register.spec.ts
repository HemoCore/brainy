import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { FakeAuthGateway } from '../../core/auth/adapters/fake-auth.gateway';
import { FakeSessionStorage } from '../../core/auth/adapters/fake-session.storage';
import { AuthGateway } from '../../core/auth/ports/auth.gateway';
import { SessionStorage } from '../../core/auth/ports/session.storage';
import { RegisterPage } from './register';

@Component({ template: '' })
class EmptyPage {}

describe('RegisterPage', () => {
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
    const fixture = TestBed.createComponent(RegisterPage);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const page = {
      element,
      fill: (id: string, value: string) => {
        const input = element.querySelector<HTMLInputElement>(`#${id}`)!;
        input.value = value;
        input.dispatchEvent(new Event('input'));
      },
      fillAll: () => {
        page.fill('firstName', 'Ada');
        page.fill('lastName', 'Lovelace');
        page.fill('email', 'ada@example.org');
        page.fill('password', 'correct horse');
      },
      submit: async () => {
        element.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
        await fixture.whenStable();
      },
      error: (id: string) => element.querySelector(`#${id}-error`)?.textContent?.trim()
    };
    return page;
  }

  it('creates a learner by default, then logs in', async () => {
    const page = await render();
    page.fillAll();
    await page.submit();

    expect(auth.accounts.at(-1)).toMatchObject({ email: 'ada@example.org', role: 'LEARNER' });
    expect(storage.session?.user.firstName).toBe('Ada');
    expect(TestBed.inject(Router).url).toBe('/catalog');
  });

  it('creates a trainer, and never offers the administrator role', async () => {
    const page = await render();
    const roles = [...page.element.querySelectorAll<HTMLInputElement>('input[type=radio]')];
    expect(roles.map((role) => role.value)).toEqual(['LEARNER', 'TRAINER']);

    page.fillAll();
    roles[1].click();
    await page.submit();

    expect(auth.accounts.at(-1)?.role).toBe('TRAINER');
  });

  it('checks the fields before calling the API', async () => {
    const page = await render();
    page.fill('firstName', '   ');
    page.fill('email', 'not-an-email');
    page.fill('password', 'short');
    await page.submit();

    expect(page.error('firstName')).toBe('Indique ton prénom');
    expect(page.error('lastName')).toBe('Indique ton nom');
    expect(page.error('email')).toBe("Cet email n'est pas valide");
    expect(page.error('password')).toBe('8 caractères minimum');
    expect(auth.accounts).toHaveLength(1);
  });

  it('refuses a password over 72 bytes, as the back-end does', async () => {
    const page = await render();
    page.fillAll();
    page.fill('password', 'é'.repeat(37)); // 37 characters, 74 bytes
    await page.submit();
    expect(page.error('password')).toBe('Ce mot de passe est trop long');

    page.fill('password', 'é'.repeat(36));
    await page.submit();
    expect(storage.session).not.toBeNull();
  });

  it('shows an email already used on its field until it is changed', async () => {
    const page = await render();
    page.fillAll();
    page.fill('email', 'lina@example.org');
    await page.submit();
    expect(page.error('email')).toBe('Cet email est déjà utilisé');

    page.fill('email', 'ada@example.org');
    await page.submit();
    expect(storage.session?.user.email).toBe('ada@example.org');
  });

  it('can be sent again unchanged after a network failure', async () => {
    auth.registerFailure = { kind: 'network' };
    const page = await render();
    page.fillAll();
    await page.submit();
    expect(page.element.querySelector('.failure')?.textContent).toContain("L'inscription a échoué");

    auth.registerFailure = null;
    await page.submit();
    expect(storage.session).not.toBeNull();
  });

  it('goes to the login page when the account is created but the login fails', async () => {
    auth.logInFailure = { kind: 'network' };
    const page = await render();
    page.fillAll();
    await page.submit();

    expect(auth.accounts).toHaveLength(2);
    expect(TestBed.inject(Router).url).toBe('/login');
  });
});
