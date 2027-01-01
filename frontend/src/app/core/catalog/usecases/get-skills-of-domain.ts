import { Injectable, inject } from '@angular/core';
import { Result, toResult } from '../../shared/result';
import { Skill } from '../models/skill';
import { CatalogGateway } from '../ports/catalog.gateway';

@Injectable({ providedIn: 'root' })
export class GetSkillsOfDomain {
  private readonly gateway = inject(CatalogGateway);

  execute(domainId: number): Promise<Result<Skill[]>> {
    return toResult(this.gateway.getSkillsOfDomain(domainId));
  }
}