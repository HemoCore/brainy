import { Component, inject, input, numberAttribute } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CourseViewModel } from './course.viewmodel';

@Component({
  selector: 'app-course',
  imports: [RouterLink],
  templateUrl: './course.html',
  styleUrl: './course.scss',
  providers: [CourseViewModel]
})
export class CoursePage {
  protected readonly vm = inject(CourseViewModel);

  /** From the URL /courses/:id. */
  readonly id = input.required({ transform: numberAttribute });

  constructor() {
    this.vm.connect(this.id);
  }
}