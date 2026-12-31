import { Injectable, Signal, computed, inject, resource, signal } from '@angular/core';
import { GetCoursesOfSkill } from '../../core/course/usecases/get-courses-of-skill';
import { errorOf, valueOf } from '../../core/shared/result';

@Injectable()
export class SkillCoursesViewModel {
  private readonly getCoursesOfSkill = inject(GetCoursesOfSkill);

  /** Route inputs of the page, handed over by connect(). */
  private readonly source = signal<{ skillId: Signal<number>; name: Signal<string | undefined> } | null>(null);

  readonly skillName = computed(() => this.source()?.name());

  private readonly coursesResource = resource({
    params: () => this.source()?.skillId(),
    loader: ({ params }) => this.getCoursesOfSkill.execute(params)
  });

  readonly courses = computed(() => valueOf(this.coursesResource.value(), []));
  readonly loading = this.coursesResource.isLoading;
  readonly error = computed(() => errorOf(this.coursesResource.value()));

  /** Called once by the page; the signals are read later, when the inputs are set. */
  connect(skillId: Signal<number>, name: Signal<string | undefined>): void {
    this.source.set({ skillId, name });
  }
}