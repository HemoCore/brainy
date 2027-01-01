import { Injectable } from '@angular/core';
import { AppError } from '../../shared/result';
import { Domain } from '../models/domain';
import { Skill } from '../models/skill';
import { CatalogGateway } from '../ports/catalog.gateway';

/** In-memory catalog for tests and demos; set `failure` to simulate an error. */
@Injectable()
export class FakeCatalogGateway extends CatalogGateway {
  domains: Domain[] = [
    { id: 1, name: 'Développement web' },
    { id: 2, name: 'Data' }
  ];

  skillsByDomain = new Map<number, Skill[]>([
    [
      1,
      [
        { id: 1, name: 'HTML', description: 'Balises', prerequisiteIds: [] },
        { id: 2, name: 'CSS', description: 'Styles', prerequisiteIds: [1] }
      ]
    ],
    [2, [{ id: 10, name: 'SQL', description: 'Requêtes', prerequisiteIds: [] }]]
  ]);

  failure: AppError | null = null;

  async getDomains(): Promise<Domain[]> {
    this.throwIfFailing();
    return this.domains;
  }

  async getSkillsOfDomain(domainId: number): Promise<Skill[]> {
    this.throwIfFailing();
    const skills = this.skillsByDomain.get(domainId);
    if (skills === undefined) {
      throw { kind: 'not-found' } satisfies AppError;
    }
    return skills;
  }

  private throwIfFailing(): void {
    if (this.failure !== null) {
      throw this.failure;
    }
  }
}