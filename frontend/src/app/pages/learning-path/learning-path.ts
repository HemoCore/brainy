import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LearningPathViewModel } from './learning-path.viewmodel';

@Component({
  selector: 'app-learning-path',
  imports: [RouterLink],
  templateUrl: './learning-path.html',
  styleUrl: './learning-path.scss',
  providers: [LearningPathViewModel]
})
export class LearningPathPage {
  protected readonly vm = inject(LearningPathViewModel);
}