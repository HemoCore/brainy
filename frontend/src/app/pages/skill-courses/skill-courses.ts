import { Component, inject, input, numberAttribute } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SkillCoursesViewModel } from './skill-courses.viewmodel';

@Component({
  selector: 'app-skill-courses',
  imports: [RouterLink],
  templateUrl: './skill-courses.html',
  styleUrl: './skill-courses.scss',
  providers: [SkillCoursesViewModel]
})
export class SkillCoursesPage {
  protected readonly vm = inject(SkillCoursesViewModel);

  /** From the URL /skills/:skillId/courses. */
  readonly skillId = input.required({ transform: numberAttribute });

  /** From the ?name=… query parameter added by the learning path page. */
  readonly name = input<string>();

  constructor() {
    this.vm.connect(this.skillId, this.name);
  }
}