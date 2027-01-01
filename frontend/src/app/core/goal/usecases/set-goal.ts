import { Injectable, inject } from '@angular/core';
import { Result, toResult } from '../../shared/result';
import { Goal } from '../models/goal';
import { GoalGateway } from '../ports/goal.gateway';

@Injectable({ providedIn: 'root' })
export class SetGoal {
  private readonly gateway = inject(GoalGateway);

  execute(skillId: number): Promise<Result<Goal>> {
    return toResult(this.gateway.setGoal(skillId));
  }
}