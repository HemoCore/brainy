import { Routes } from '@angular/router';
import {CatalogPage} from './pages/catalog/catalog';

export const routes: Routes = [
  { path: '', redirectTo: 'catalog', pathMatch: 'full' },
  { path: 'catalog', component: CatalogPage }
];
