import { Routes } from '@angular/router';
import { hasRole, loggedIn, loggedOut } from './core/auth/adapters/access.guards';
import { CatalogPage } from './pages/catalog/catalog';
import { GoalPage } from './pages/goal/goal';
import { LearningPathPage } from './pages/learning-path/learning-path';
import { LoginPage } from './pages/login/login';
import { ProfilePage } from './pages/profile/profile';
import { RegisterPage } from './pages/register/register';
import {SkillCoursesPage} from './pages/skill-courses/skill-courses';
import {CoursePage} from './pages/course/course';

export const routes: Routes = [
  { path: '', redirectTo: 'catalog', pathMatch: 'full' },

  // Visitors
  { path: 'login', component: LoginPage, title: 'Connexion · Brainy', canActivate: [loggedOut] },
  { path: 'register', component: RegisterPage, title: 'Créer un compte · Brainy', canActivate: [loggedOut] },

  // Every logged-in user
  { path: 'catalog', component: CatalogPage, title: 'Catalogue · Brainy', canActivate: [loggedIn] },
  { path: 'skills/:skillId/courses', component: SkillCoursesPage, title: 'Cours · Brainy', canActivate: [loggedIn] },
  { path: 'courses/:id', component: CoursePage, title: 'Cours · Brainy', canActivate: [loggedIn] },

  // Learners
  { path: 'profile', component: ProfilePage, title: 'Mon profil · Brainy', canActivate: [hasRole('LEARNER')] },
  { path: 'goal', component: GoalPage, title: 'Mon objectif · Brainy', canActivate: [hasRole('LEARNER')] },
  { path: 'learning-path', component: LearningPathPage, title: 'Mon parcours · Brainy', canActivate: [hasRole('LEARNER')] }
];
