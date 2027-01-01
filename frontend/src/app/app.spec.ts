import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';
import { FakeSessionStorage } from './core/auth/adapters/fake-session.storage';
import { SessionStorage } from './core/auth/ports/session.storage';

@Component({ template: '' })
class EmptyPage {}

describe('App', () => {
  let storage: FakeSessionStorage;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([{ path: '**', component: EmptyPage }]),
        { provide: SessionStorage, useClass: FakeSessionStorage }
      ]
    });
    storage = TestBed.inject(SessionStorage) as FakeSessionStorage;
    storage.session = {
      token: 'abc',
      user: { id: 1, firstName: 'Lina', lastName: 'Martin', email: 'lina@example.org', role: 'LEARNER' }
    };
  });

  async function render() {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  it('should link to the catalog, the profile, the goal and the learning path', async () => {
    const { element } = await render();
    const links = [...element.querySelectorAll('nav a')];
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/catalog', '/profile', '/goal', '/learning-path']);
  });

  it('hides the menu while nobody is logged in', async () => {
    storage.session = null;
    const { element } = await render();

    expect(element.querySelector('header')).toBeNull();
  });

  it('logs out: the token is removed and the login page opens', async () => {
    const { fixture, element } = await render();
    expect(element.querySelector('.account')?.textContent).toContain('Lina Martin');

    element.querySelector<HTMLButtonElement>('.account button')!.click();
    await fixture.whenStable();

    expect(storage.session).toBeNull();
    expect(element.querySelector('header')).toBeNull();
    expect(TestBed.inject(Router).url).toBe('/login');
  });
});
