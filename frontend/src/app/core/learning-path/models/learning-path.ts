/** Parcours d'apprentissage (GET /api/user/learning-path). */
export interface LearningPath {
  goal: { id: number; name: string };
  goalReached: boolean;
  steps: LearningPathStep[];
}

export interface LearningPathStep {
  /** Numéro d'étape, à partir de 1. */
  order: number;
  skillId: number;
  name: string;
}
