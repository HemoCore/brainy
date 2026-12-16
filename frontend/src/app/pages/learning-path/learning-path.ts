import { Component, computed, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { LearningPathService } from '../../services/learning-path.service';

@Component({
  selector: 'app-learning-path',
  imports: [RouterLink],
  templateUrl: './learning-path.html',
  styleUrl: './learning-path.scss'
})
export class LearningPathPage {
  private readonly learningPathService = inject(LearningPathService);

  /** Recalculé à chaque visite de la page, ou à la demande avec « Recalculer ». */
  readonly path = this.learningPathService.learningPathResource();

  /** Le back-end répond 409 tant que l'apprenant n'a pas choisi d'objectif. */
  readonly noGoal = computed(() => {
    const error = this.path.error();
    return error instanceof HttpErrorResponse && error.status === 409;
  });

  readonly stepCount = computed(() => {
    const count = this.path.hasValue() ? this.path.value().steps.length : 0;
    return count === 1 ? '1 étape' : `${count} étapes`;
  });

  recompute(): void {
    this.path.reload();
  }
}
