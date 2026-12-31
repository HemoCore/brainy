import { Injectable, Signal, computed, inject, resource, signal } from '@angular/core';
import { GetCourse } from '../../core/course/usecases/get-course';
import { errorOf } from '../../core/shared/result';

@Injectable()
export class CourseViewModel {
  private readonly getCourse = inject(GetCourse);

  /** Route input of the page, handed over by connect(). */
  private readonly courseId = signal<Signal<number> | null>(null);

  private readonly courseResource = resource({
    params: () => this.courseId()?.(),
    loader: ({ params }) => this.getCourse.execute(params)
  });

  readonly course = computed(() => {
    const result = this.courseResource.value();
    return result?.ok ? result.value : null;
  });
  readonly error = computed(() => errorOf(this.courseResource.value()));
  readonly notFound = computed(() => this.error()?.kind === 'not-found');

  /** Called once by the page; the signal is read later, when the input is set. */
  connect(courseId: Signal<number>): void {
    this.courseId.set(courseId);
  }
}