import { Injectable, computed, inject, resource } from '@angular/core';
import { GetLearningPath } from '../../core/learning-path/usecases/get-learning-path';
import { errorOf } from '../../core/shared/result';

@Injectable()
export class LearningPathViewModel {
  private readonly getLearningPath = inject(GetLearningPath);

  /** Recomputed on every visit of the page, or on demand with recompute(). */
  private readonly pathResource = resource({ loader: () => this.getLearningPath.execute() });

  readonly path = computed(() => {
    const result = this.pathResource.value();
    return result?.ok ? result.value : null;
  });
  readonly loading = this.pathResource.isLoading;
  readonly error = computed(() => errorOf(this.pathResource.value()));

  /** The back-end answers 409 (conflict) while the learner has no goal. */
  readonly noGoal = computed(() => this.error()?.kind === 'conflict');

  readonly stepCount = computed(() => {
    const count = this.path()?.steps.length ?? 0;
    return count === 1 ? '1 étape' : `${count} étapes`;
  });

  recompute(): void {
    this.pathResource.reload();
  }
}