import { Course, CourseSummary } from '../models/course';

/** Access to courses. Implementations reject with an AppError. */
export abstract class CourseGateway {
  abstract getCoursesOfSkill(skillId: number): Promise<CourseSummary[]>;

  /** Rejects with a 'not-found' error when the course does not exist. */
  abstract getCourse(courseId: number): Promise<Course>;
}