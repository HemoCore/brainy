import { Component, inject } from '@angular/core';
import { CatalogViewModel } from './catalog.viewmodel';

@Component({
  selector: 'app-catalog',
  templateUrl: './catalog.html',
  styleUrl: './catalog.scss',
  providers: [CatalogViewModel]
})
export class CatalogPage {
  protected readonly vm = inject(CatalogViewModel);
}