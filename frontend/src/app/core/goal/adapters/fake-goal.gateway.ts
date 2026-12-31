import { Injectable } from '@angular/core';
import { AppError } from '../../shared/result';
import { Goal } from '../models/goal';
import { GoalGateway } from '../ports/goal.gateway';

/** In-memory goal for tests and demos; set `failure` to simulate an error. */
@Injectable()
export class FakeGoalGateway extends GoalGateway {
  goal: Goal | null = null;

  /** Names used when saving, aligned with FakeCatalogGateway. */
  skillNames = new Map<number, string>([
    [1, 'HTML'],
    [2, 'CSS'],
    [10, 'SQL']
  ]);

  failure: AppError | null = null;

  async getGoal(): Promise<Goal | null> {
    this.throwIfFailing();
    return this.goal;
  }

  async setGoal(skillId: number): Promise<Goal> {
    this.throwIfFailing();
    const skillName = this.skillNames.get(skillId);
    if (skillName === undefined) {
      throw { kind: 'not-found' } satisfies AppError;
    }
    this.goal = { skillId, skillName };
    return this.goal;
  }

  private throwIfFailing(): void {
    if (this.failure !== null) {
      throw this.failure;
    }
  }
}