import { Injectable } from '@angular/core';
import { DomainSkillBrowser } from '../shared/domain-skill-browser';

@Injectable()
export class CatalogViewModel {
  readonly browser = new DomainSkillBrowser();
}
