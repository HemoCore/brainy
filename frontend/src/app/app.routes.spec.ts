import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { FakeSessionStorage } from './core/auth/adapters/fake-session.storage';
import { hasRole } from './core/auth/adapters/access.guards';
import { CurrentSession } from './core/auth/current-session';
import { Role } from './core/auth/models/account';
import { SessionStorage } from './core/auth/ports/session.storage';

/** Real routes and guards, without the content of the pages. */
describe('routes', () => {
  const LEARNER_PAGES = ['/profile', '/goal', '/learning-path'];
  const SHARED_PAGES = ['/catalog', '/skills/3/courses', '/courses/1'];
  const VISITOR_PAGES = ['/login', '/register'];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          ...routes.map(({ component, ...route }) => (component ? { ...route, children: [] } : route)),
          { path: 'trainer-page', children: [], canActivate: [hasRole('TRAINER')] },
          { path: 'admin-page', children: [], canActivate: [hasRole('ADMIN')] }
        ]),
        { provide: SessionStorage, useClass: FakeSessionStorage }
      ]
    });
  });

  function logInAs(role: Role) {
    TestBed.inject(CurrentSession).start({
      token: 'abc',
      user: { id: 1, firstName: 'Lina', lastName: 'Martin', email: 'lina@example.org', role }
    });
  }

  /** Pages reached when opening each of these addresses. */
  async function open(urls: string[]) {
    const router = TestBed.inject(Router);
    const reached: string[] = [];
    for (const url of urls) {
      await router.navigateByUrl(url);
      reached.push(router.url);
    }
    return reached;
  }

  it('sends visitors to the login page', async () => {
    const reached = await open(['/', ...SHARED_PAGES, ...LEARNER_PAGES, '/trainer-page', '/admin-page']);

    expect(new Set(reached)).toEqual(new Set(['/login']));
    expect(await open(VISITOR_PAGES)).toEqual(VISITOR_PAGES);
  });

  it('opens the learner pages to learners', async () => {
    logInAs('LEARNER');

    expect(await open([...SHARED_PAGES, ...LEARNER_PAGES])).toEqual([...SHARED_PAGES, ...LEARNER_PAGES]);
    expect(await open(['/trainer-page', '/admin-page'])).toEqual(['/catalog', '/catalog']);
  });

  it.each([
    ['TRAINER', '/trainer-page', '/admin-page'],
    ['ADMIN', '/admin-page', '/trainer-page']
  ] as const)('keeps a %s out of the pages of the other roles', async (role, own, other) => {
    logInAs(role);

    expect(await open([...SHARED_PAGES, own])).toEqual([...SHARED_PAGES, own]);
    expect(new Set(await open([...LEARNER_PAGES, other]))).toEqual(new Set(['/catalog']));
  });

  it('skips login and registration once logged in', async () => {
    logInAs('LEARNER');

    expect(await open(VISITOR_PAGES)).toEqual(['/catalog', '/catalog']);
  });
});
