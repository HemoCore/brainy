import { Role } from './core/auth/models/account';

export interface MenuItem {
  path: string;
  label: string;
}

const CATALOG: MenuItem = { path: '/catalog', label: 'Catalogue' };

/** Menu of each role. Add the trainer and administrator pages here once they exist. */
export const MENU_BY_ROLE: Record<Role, MenuItem[]> = {
  LEARNER: [
    CATALOG,
    { path: '/profile', label: 'Mon profil' },
    { path: '/goal', label: 'Mon objectif' },
    { path: '/learning-path', label: 'Mon parcours' }
  ],
  TRAINER: [CATALOG],
  ADMIN: [CATALOG]
};
