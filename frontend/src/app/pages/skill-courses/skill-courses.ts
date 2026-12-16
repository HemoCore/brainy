import { Component, inject, input, numberAttribute } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CourseService } from '../../services/course.service';

@Component({
  selector: 'app-skill-courses',
  imports: [RouterLink],
  templateUrl: './skill-courses.html',
  styleUrl: './skill-courses.scss'
})
export class SkillCoursesPage {
  private readonly courseService = inject(CourseService);

  /** Vient de l'adresse /skills/:skillId/courses. */
  readonly skillId = input.required({ transform: numberAttribute });

  /** Vient du paramètre ?name=… ajouté par la page « Mon parcours ». */
  readonly name = input<string>();

  readonly courses = this.courseService.coursesOfSkillResource(this.skillId);
}
