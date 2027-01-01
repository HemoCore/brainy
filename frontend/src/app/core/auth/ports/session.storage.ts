import { Session } from '../models/session';

/** Keeps the session when the page is reloaded. */
export abstract class SessionStorage {
  abstract load(): Session | null;
  abstract save(session: Session): void;
  abstract clear(): void;
}
