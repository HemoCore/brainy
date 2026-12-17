import { Component, computed, inject, input, numberAttribute } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { CourseService } from '../../services/course.service';

@Component({
  selector: 'app-course',
  imports: [RouterLink],
  templateUrl: './course.html',
  styleUrl: './course.scss'
})
export class CoursePage {
  private readonly courseService = inject(CourseService);

  /** Vient de l'adresse /courses/:id. */
  readonly id = input.required({ transform: numberAttribute });

  readonly course = this.courseService.courseResource(this.id);

  /** Le back-end répond 404 si le cours n'existe pas. */
  readonly notFound = computed(() => {
    const error = this.course.error();
    return error instanceof HttpErrorResponse && error.status === 404;
  });
}
