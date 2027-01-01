import { Injectable } from '@angular/core';
import { AppError } from '../../shared/result';
import { UserSkill } from '../models/user-skill';
import { ProfileGateway } from '../ports/profile.gateway';

/** In-memory profile for tests and demos; set `failure` to simulate an error. */
@Injectable()
export class FakeProfileGateway extends ProfileGateway {
  knownSkills: UserSkill[] = [{ id: 1, name: 'HTML' }];

  /** Names used when saving, aligned with FakeCatalogGateway. */
  skillNames = new Map<number, string>([
    [1, 'HTML'],
    [2, 'CSS'],
    [10, 'SQL']
  ]);

  failure: AppError | null = null;

  async getKnownSkills(): Promise<UserSkill[]> {
    this.throwIfFailing();
    return this.knownSkills;
  }

  async setKnownSkills(skillIds: number[]): Promise<UserSkill[]> {
    this.throwIfFailing();
    this.knownSkills = skillIds.map((id) => ({ id, name: this.skillNames.get(id) ?? `#${id}` }));
    return this.knownSkills;
  }

  private throwIfFailing(): void {
    if (this.failure !== null) {
      throw this.failure;
    }
  }
}