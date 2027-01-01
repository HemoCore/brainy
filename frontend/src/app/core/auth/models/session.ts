import { Account } from './account';

/** Utilisateur connecté et token JWT à envoyer à l'API. */
export interface Session {
  token: string;
  user: Account;
}
