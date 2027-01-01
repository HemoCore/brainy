import { Domain } from '../models/domain';
import { Skill } from '../models/skill';

/** Access to the catalog. Implementations reject with an AppError. */
export abstract class CatalogGateway {
  abstract getDomains(): Promise<Domain[]>;

  /** Rejects with a 'not-found' error when the domain does not exist. */
  abstract getSkillsOfDomain(domainId: number): Promise<Skill[]>;
}