/** Un cours dans une liste (GET /api/skills/{id}/courses). */
export interface CourseSummary {
  id: number;
  title: string;
}

/** Un cours complet (GET /api/courses/{id}). */
export interface Course {
  id: number;
  title: string;
  content: string;
  skillId: number;
}
