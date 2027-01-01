export type Role = 'LEARNER' | 'TRAINER' | 'ADMIN';

/** Compte d'un utilisateur, sans son mot de passe. */
export interface Account {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
}
