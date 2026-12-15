import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { ProfileService } from '../../services/profile.service';
import { Domain } from '../../models/domain';
import { Skill } from '../../models/skill';
import { UserSkill } from '../../models/user-skill';

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.html',
  styleUrl: './profile.scss'
})
export class ProfilePage {
  private readonly profileService = inject(ProfileService);
  private readonly apiUrl = 'http://localhost:8080/api';

  /** Compétences enregistrées en base. */
  readonly knownSkills = this.profileService.knownSkillsResource();

  readonly domains = httpResource<Domain[]>(() => `${this.apiUrl}/domains`, { defaultValue: [] });

  /** Premier domaine par défaut, puis celui choisi par l'apprenant. */
  readonly selectedDomainId = linkedSignal<number | null>(() => this.domains.value()[0]?.id ?? null);

  /** Recharge automatiquement les compétences quand le domaine sélectionné change. */
  readonly skills = httpResource<Skill[]>(
    () => {
      const domainId = this.selectedDomainId();
      return domainId === null ? undefined : `${this.apiUrl}/domains/${domainId}/skills`;
    },
    { defaultValue: [] }
  );

  /** Sélection en cours d'édition : repart de ce qui est enregistré à chaque rechargement. */
  readonly selection = linkedSignal<UserSkill[]>(() => this.knownSkills.value());

  readonly selectedIds = computed(() => new Set(this.selection().map((skill) => skill.id)));

  readonly hasChanges = computed(() => {
    const saved = new Set(this.knownSkills.value().map((skill) => skill.id));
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
    this.selection.set(this.knownSkills.value());
  }

  async save(): Promise<void> {
    this.saveStatus.set('saving');
    try {
      const saved = await firstValueFrom(
        this.profileService.updateKnownSkills([...this.selectedIds()])
      );
      // Met à jour la ressource : la sélection (linkedSignal) se recale sur ce qui est enregistré.
      this.knownSkills.set(saved);
      this.saveStatus.set('saved');
    } catch {
      this.saveStatus.set('error');
    }
  }
}
