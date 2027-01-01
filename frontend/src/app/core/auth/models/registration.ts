import { Role } from './account';

/** Données d'inscription (POST /api/auth/register). Le rôle ADMIN n'est pas proposé. */
export interface Registration {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: Exclude<Role, 'ADMIN'>;
}
