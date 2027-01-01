import { LearningPath } from '../models/learning-path';

/** Access to the learning path computed from the profile and the goal. */
export abstract class LearningPathGateway {
  /** Rejects with a 'conflict' error while the learner has no goal. */
  abstract getLearningPath(): Promise<LearningPath>;
}