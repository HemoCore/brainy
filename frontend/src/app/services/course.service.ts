import { Injectable } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { Course, CourseSummary } from '../models/course';

@Injectable({ providedIn: 'root' })
export class CourseService {
  private readonly apiUrl = 'http://localhost:8080/api';

  /** Cours d'une compétence, rechargés quand skillId change ; rien n'est demandé tant qu'il vaut null. */
  coursesOfSkillResource(skillId: () => number | null) {
    return httpResource<CourseSummary[]>(
      () => {
        const id = skillId();
        return id === null ? undefined : `${this.apiUrl}/skills/${id}/courses`;
      },
      { defaultValue: [] }
    );
  }

  /** Un cours complet, rechargé quand courseId change. */
  courseResource(courseId: () => number | null) {
    return httpResource<Course>(() => {
      const id = courseId();
      return id === null ? undefined : `${this.apiUrl}/courses/${id}`;
    });
  }
}
