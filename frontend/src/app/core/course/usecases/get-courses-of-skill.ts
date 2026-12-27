import { Injectable, inject } from '@angular/core';
import { Result, toResult } from '../../shared/result';
import { CourseSummary } from '../models/course';
import { CourseGateway } from '../ports/course.gateway';

@Injectable({ providedIn: 'root' })
export class GetCoursesOfSkill {
  private readonly gateway = inject(CourseGateway);

  execute(skillId: number): Promise<Result<CourseSummary[]>> {
    return toResult(this.gateway.getCoursesOfSkill(skillId));
  }
}