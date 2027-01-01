import { Routes } from '@angular/router';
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
  { path: 'login', component: LoginPage, title: 'Connexion · Brainy' },
  { path: 'register', component: RegisterPage, title: 'Créer un compte · Brainy' },
  { path: 'catalog', component: CatalogPage, title: 'Catalogue · Brainy' },
  { path: 'profile', component: ProfilePage, title: 'Mon profil · Brainy' },
  { path: 'goal', component: GoalPage, title: 'Mon objectif · Brainy' },
  { path: 'learning-path', component: LearningPathPage, title: 'Mon parcours · Brainy' },
  { path: 'skills/:skillId/courses', component: SkillCoursesPage, title: 'Cours · Brainy' },
  { path: 'courses/:id', component: CoursePage, title: 'Cours · Brainy' }
];
