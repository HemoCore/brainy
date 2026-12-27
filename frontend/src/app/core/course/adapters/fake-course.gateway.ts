import { Injectable } from '@angular/core';
import { AppError } from '../../shared/result';
import { Course, CourseSummary } from '../models/course';
import { CourseGateway } from '../ports/course.gateway';

/** In-memory courses for tests and demos; set `failure` to simulate an error. */
@Injectable()
export class FakeCourseGateway extends CourseGateway {
  courses: Course[] = [
    { id: 1, title: 'Les balises HTML', content: 'Une page HTML est faite de balises.', skillId: 1 },
    { id: 2, title: 'Les formulaires', content: 'La balise form regroupe des champs.', skillId: 1 },
    { id: 3, title: 'Les sélecteurs CSS', content: 'Un sélecteur cible des éléments.', skillId: 2 }
  ];

  failure: AppError | null = null;

  async getCoursesOfSkill(skillId: number): Promise<CourseSummary[]> {
    this.throwIfFailing();
    return this.courses
      .filter((course) => course.skillId === skillId)
      .map(({ id, title }) => ({ id, title }));
  }

  async getCourse(courseId: number): Promise<Course> {
    this.throwIfFailing();
    const course = this.courses.find((candidate) => candidate.id === courseId);
    if (course === undefined) {
      throw { kind: 'not-found' } satisfies AppError;
    }
    return course;
  }

  private throwIfFailing(): void {
    if (this.failure !== null) {
      throw this.failure;
    }
  }
}