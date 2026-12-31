import { Injectable, inject } from '@angular/core';
import { Result, toResult } from '../../shared/result';
import { LearningPath } from '../models/learning-path';
import { LearningPathGateway } from '../ports/learning-path.gateway';

@Injectable({ providedIn: 'root' })
export class GetLearningPath {
  private readonly gateway = inject(LearningPathGateway);

  /** Fails with a 'conflict' error while the learner has no goal. */
  execute(): Promise<Result<LearningPath>> {
    return toResult(this.gateway.getLearningPath());
  }
}