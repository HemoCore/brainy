import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../../shared/adapters/api-url';
import { fromHttp } from '../../shared/adapters/http-error';
import { Course, CourseSummary } from '../models/course';
import { CourseGateway } from '../ports/course.gateway';

@Injectable()
export class HttpCourseGateway extends CourseGateway {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);

  getCoursesOfSkill(skillId: number): Promise<CourseSummary[]> {
    return fromHttp(this.http.get<CourseSummary[]>(`${this.apiUrl}/skills/${skillId}/courses`));
  }

  getCourse(courseId: number): Promise<Course> {
    return fromHttp(this.http.get<Course>(`${this.apiUrl}/courses/${courseId}`));
  }
}