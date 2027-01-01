import { vi } from 'vitest';
import { Session } from '../models/session';
import { LocalSessionStorage, SESSION_KEY } from './local-session.storage';

describe('LocalSessionStorage', () => {
  const session: Session = {
    token: 'abc',
    user: { id: 1, firstName: 'Lina', lastName: 'Martin', email: 'lina@example.org', role: 'LEARNER' }
  };

  const values = new Map<string, string>();

  // Recent Node versions hide the localStorage of the test page behind their own, which is disabled.
  beforeEach(() => {
    values.clear();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key)
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('gives the session back after a page reload', () => {
    new LocalSessionStorage().save(session);

    expect(new LocalSessionStorage().load()).toEqual(session);
  });

  it('removes the token from the browser', () => {
    const storage = new LocalSessionStorage();
    storage.save(session);
    storage.clear();

    expect(values.size).toBe(0);
    expect(storage.load()).toBeNull();
  });

  it('ignores an unreadable value', () => {
    for (const value of ['not json', '{}', 'null', '{"token":"abc"}']) {
      values.set(SESSION_KEY, value);
      expect(new LocalSessionStorage().load()).toBeNull();
    }
  });
});
