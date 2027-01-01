import { Injectable, computed, inject, linkedSignal, resource, signal } from '@angular/core';
import { Skill } from '../../core/catalog/models/skill';
import { Goal } from '../../core/goal/models/goal';
import { GetGoal } from '../../core/goal/usecases/get-goal';
import { SetGoal } from '../../core/goal/usecases/set-goal';
import { GetKnownSkills } from '../../core/profile/usecases/get-known-skills';
import { errorOf, ok, valueOf } from '../../core/shared/result';
import { DomainSkillBrowser } from '../shared/domain-skill-browser';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

@Injectable()
export class GoalViewModel {
  private readonly getKnownSkills = inject(GetKnownSkills);
  private readonly getGoal = inject(GetGoal);
  private readonly setGoal = inject(SetGoal);

  readonly browser = new DomainSkillBrowser();

  /** Goal saved in the back-end (null while none is defined). */
  private readonly goalResource = resource({ loader: () => this.getGoal.execute() });
  readonly goal = computed(() => valueOf(this.goalResource.value(), null));
  readonly goalLoading = this.goalResource.isLoading;

  /** Skills already declared in the profile, to flag them. */
  private readonly knownSkillsResource = resource({ loader: () => this.getKnownSkills.execute() });
  readonly knownIds = computed(
    () => new Set(valueOf(this.knownSkillsResource.value(), []).map((skill) => skill.id))
  );

  readonly loadError = computed(
    () => errorOf(this.goalResource.value()) ?? this.browser.domainsError()
  );

  /** Current choice: starts again from the saved goal on every reload. */
  readonly selected = linkedSignal<Goal | null>(() => this.goal());

  readonly hasChanges = computed(() => this.selected()?.skillId !== this.goal()?.skillId);

  /** Choosing a skill already mastered would give an empty learning path. */
  readonly selectedIsKnown = computed(() => {
    const selected = this.selected();
    return selected !== null && this.knownIds().has(selected.skillId);
  });

  readonly saveStatus = signal<SaveStatus>('idle');

  choose(skill: Skill): void {
    this.saveStatus.set('idle');
    this.selected.set({ skillId: skill.id, skillName: skill.name });
  }

  cancel(): void {
    this.saveStatus.set('idle');
    this.selected.set(this.goal());
  }

  async save(): Promise<void> {
    const selected = this.selected();
    if (selected === null) {
      return;
    }
    this.saveStatus.set('saving');
    const result = await this.setGoal.execute(selected.skillId);
    if (result.ok) {
      // The choice (linkedSignal) follows the saved goal again.
      this.goalResource.set(ok(result.value));
      this.saveStatus.set('saved');
    } else {
      this.saveStatus.set('error');
    }
  }
}