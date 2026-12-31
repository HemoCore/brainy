import { Goal } from '../models/goal';

/** Access to the learner's goal. Implementations reject with an AppError. */
export abstract class GoalGateway {
  /** Resolves with null while no goal is defined. */
  abstract getGoal(): Promise<Goal | null>;

  /** Defines or replaces the goal and returns what was saved. */
  abstract setGoal(skillId: number): Promise<Goal>;
}