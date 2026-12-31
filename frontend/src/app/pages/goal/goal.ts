import { Component, inject } from '@angular/core';
import { GoalViewModel } from './goal.viewmodel';

@Component({
  selector: 'app-goal',
  templateUrl: './goal.html',
  styleUrl: './goal.scss',
  providers: [GoalViewModel]
})
export class GoalPage {
  protected readonly vm = inject(GoalViewModel);
}