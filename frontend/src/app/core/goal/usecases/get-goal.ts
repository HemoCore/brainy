import { Injectable, inject } from '@angular/core';
import { Result, toResult } from '../../shared/result';
import { Goal } from '../models/goal';
import { GoalGateway } from '../ports/goal.gateway';

@Injectable({ providedIn: 'root' })
export class GetGoal {
  private readonly gateway = inject(GoalGateway);

  /** Succeeds with null while no goal is defined. */
  execute(): Promise<Result<Goal | null>> {
    return toResult(this.gateway.getGoal());
  }
}