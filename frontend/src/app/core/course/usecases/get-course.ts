import { Injectable, inject } from '@angular/core';
import { Result, toResult } from '../../shared/result';
import { Course } from '../models/course';
import { CourseGateway } from '../ports/course.gateway';

@Injectable({ providedIn: 'root' })
export class GetCourse {
  private readonly gateway = inject(CourseGateway);

  execute(courseId: number): Promise<Result<Course>> {
    return toResult(this.gateway.getCourse(courseId));
  }
}