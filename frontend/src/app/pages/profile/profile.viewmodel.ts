import { Injectable, computed, inject, linkedSignal, resource, signal } from '@angular/core';
import { Domain } from '../../core/catalog/models/domain';
import { Skill } from '../../core/catalog/models/skill';
import { GetDomains } from '../../core/catalog/usecases/get-domains';
import { GetSkillsOfDomain } from '../../core/catalog/usecases/get-skills-of-domain';
import { UserSkill } from '../../core/profile/models/user-skill';
import { GetKnownSkills } from '../../core/profile/usecases/get-known-skills';
import { SetKnownSkills } from '../../core/profile/usecases/set-known-skills';
import { errorOf, ok, valueOf } from '../../core/shared/result';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

@Injectable()
export class ProfileViewModel {
  private readonly getDomains = inject(GetDomains);
  private readonly getSkillsOfDomain = inject(GetSkillsOfDomain);
  private readonly getKnownSkills = inject(GetKnownSkills);
  private readonly setKnownSkills = inject(SetKnownSkills);

  /** Skills saved in the back-end. */
  private readonly knownSkillsResource = resource({ loader: () => this.getKnownSkills.execute() });
  readonly knownSkills = computed(() => valueOf(this.knownSkillsResource.value(), []));
  readonly knownSkillsLoading = this.knownSkillsResource.isLoading;

  private readonly domainsResource = resource({ loader: () => this.getDomains.execute() });
  readonly domains = computed(() => valueOf(this.domainsResource.value(), []));

  readonly loadError = computed(
    () => errorOf(this.knownSkillsResource.value()) ?? errorOf(this.domainsResource.value())
  );

  /** First domain by default, then the one chosen by the learner. */
  readonly selectedDomainId = linkedSignal<number | null>(() => this.domains()[0]?.id ?? null);

  private readonly skillsResource = resource({
    params: () => this.selectedDomainId() ?? undefined,
    loader: ({ params }) => this.getSkillsOfDomain.execute(params)
  });
  readonly skills = computed(() => valueOf(this.skillsResource.value(), []));
  readonly skillsLoading = this.skillsResource.isLoading;
  readonly skillsError = computed(() => errorOf(this.skillsResource.value()));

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

  selectDomain(domain: Domain): void {
    this.selectedDomainId.set(domain.id);
  }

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