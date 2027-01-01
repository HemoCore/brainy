import { Injectable } from '@angular/core';
import { AppError } from '../../shared/result';
import { LearningPath } from '../models/learning-path';
import { LearningPathGateway } from '../ports/learning-path.gateway';

/**
 * In-memory learning path for tests and demos.
 * Set `path` to null to simulate a learner without goal, `failure` for any other error.
 */
@Injectable()
export class FakeLearningPathGateway extends LearningPathGateway {
  path: LearningPath | null = {
    goal: { id: 2, name: 'CSS' },
    goalReached: false,
    steps: [
      { order: 1, skillId: 1, name: 'HTML' },
      { order: 2, skillId: 2, name: 'CSS' }
    ]
  };

  failure: AppError | null = null;

  async getLearningPath(): Promise<LearningPath> {
    if (this.failure !== null) {
      throw this.failure;
    }
    if (this.path === null) {
      throw { kind: 'conflict' } satisfies AppError;
    }
    return this.path;
  }
}