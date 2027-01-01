import { Injectable, computed, inject, linkedSignal, resource, signal } from '@angular/core';
import { Skill } from '../../core/catalog/models/skill';
import { UserSkill } from '../../core/profile/models/user-skill';
import { GetKnownSkills } from '../../core/profile/usecases/get-known-skills';
import { SetKnownSkills } from '../../core/profile/usecases/set-known-skills';
import { errorOf, ok, valueOf } from '../../core/shared/result';
import { DomainSkillBrowser } from '../shared/domain-skill-browser';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

@Injectable()
export class ProfileViewModel {
  private readonly getKnownSkills = inject(GetKnownSkills);
  private readonly setKnownSkills = inject(SetKnownSkills);

  readonly browser = new DomainSkillBrowser();

  /** Skills saved in the back-end. */
  private readonly knownSkillsResource = resource({ loader: () => this.getKnownSkills.execute() });
  readonly knownSkills = computed(() => valueOf(this.knownSkillsResource.value(), []));
  readonly knownSkillsLoading = this.knownSkillsResource.isLoading;

  /**
   * Editing is only allowed once the saved skills are loaded: the PUT replaces the whole
   * selection, so saving after a failed load would erase the skills stored in the back-end.
   */
  readonly canEdit = computed(() => this.knownSkillsResource.value()?.ok === true);

  readonly loadError = computed(
    () => errorOf(this.knownSkillsResource.value()) ?? this.browser.domainsError()
  );

  /** Selection being edited: starts again from the saved skills on every reload. */
  readonly selection = linkedSignal<UserSkill[]>(() => this.knownSkills());
  readonly selectedIds = computed(() => new Set(this.selection().map((skill) => skill.id)));

  readonly hasChanges = computed(() => {
    const saved = new Set(this.knownSkills().map((skill) => skill.id));
    const current = this.selectedIds();
    return saved.size !== current.size || [...current].some((id) => !saved.has(id));
  });

  readonly sortedSelection = computed(() =>
    [...this.selection()].sort((a, b) => a.name.localeCompare(b.name, 'fr'))
  );

  readonly saveStatus = signal<SaveStatus>('idle');

  toggle(skill: Skill | UserSkill): void {
    this.saveStatus.set('idle');
    this.selection.update((selection) =>
      this.selectedIds().has(skill.id)
        ? selection.filter((selected) => selected.id !== skill.id)
        : [...selection, { id: skill.id, name: skill.name }]
    );
  }

  cancel(): void {
    this.saveStatus.set('idle');
    this.selection.set(this.knownSkills());
  }

  async save(): Promise<void> {
    if (!this.canEdit()) {
      return;
    }
    this.saveStatus.set('saving');
    const result = await this.setKnownSkills.execute([...this.selectedIds()]);
    if (result.ok) {
      // The selection (linkedSignal) follows the saved skills again.
      this.knownSkillsResource.set(ok(result.value));
      this.saveStatus.set('saved');
    } else {
      this.saveStatus.set('error');
    }
  }
}