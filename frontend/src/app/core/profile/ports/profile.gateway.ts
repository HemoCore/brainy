import { UserSkill } from '../models/user-skill';

/** Access to the skills the learner already masters. Implementations reject with an AppError. */
export abstract class ProfileGateway {
  abstract getKnownSkills(): Promise<UserSkill[]>;

  /** Replaces the whole selection and returns what was saved. */
  abstract setKnownSkills(skillIds: number[]): Promise<UserSkill[]>;
}