import { Component, computed, inject, linkedSignal, signal} from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CatalogService } from '../../services/catalog.service';
import { ProfileService } from '../../services/profile.service';
import { Domain } from '../../core/catalog/models/domain';
import { Skill } from '../../core/catalog/models/skill';
import { UserSkill } from '../../models/user-skill';

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.html',
  styleUrl: './profile.scss'
})
export class ProfilePage {
  private readonly catalogService = inject(CatalogService);
  private readonly profileService = inject(ProfileService);

  /** Compétences enregistrées en base. */
  readonly knownSkills = this.profileService.knownSkillsResource();

  readonly domains = this.catalogService.domainsResource();

  /** Premier domaine par défaut, puis celui choisi par l'apprenant. */
  readonly selectedDomainId = linkedSignal<number | null>(() => this.domains.value()[0]?.id ?? null);

  /** Recharge automatiquement les compétences quand le domaine sélectionné change. */
  readonly skills = this.catalogService.skillsOfDomainResource(this.selectedDomainId);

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
