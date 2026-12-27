import { Component, computed, inject, linkedSignal, signal} from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CatalogService } from '../../services/catalog.service';
import { GoalService } from '../../services/goal.service';
import { ProfileService } from '../../services/profile.service';
import { Domain } from '../../core/catalog/models/domain';
import { Goal } from '../../models/goal';
import { Skill } from '../../core/catalog/models/skill';

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

@Component({
  selector: 'app-goal',
  templateUrl: './goal.html',
  styleUrl: './goal.scss'
})
export class GoalPage {
  private readonly catalogService = inject(CatalogService);
  private readonly goalService = inject(GoalService);
  private readonly profileService = inject(ProfileService);

  /** Objectif enregistré en base (null s'il n'y en a pas encore). */
  readonly goal = this.goalService.goalResource();

  /** Compétences déjà déclarées dans le profil (US2), pour les signaler. */
  readonly knownSkills = this.profileService.knownSkillsResource();
  readonly knownIds = computed(() => new Set(this.knownSkills.value().map((skill) => skill.id)));

  readonly domains = this.catalogService.domainsResource();
  readonly selectedDomainId = linkedSignal<number | null>(() => this.domains.value()[0]?.id ?? null);
  readonly skills = this.catalogService.skillsOfDomainResource(this.selectedDomainId);

  private readonly skillNames = computed(
    () => new Map(this.skills.value().map((skill) => [skill.id, skill.name]))
  );

  /** Choix en cours : repart de l'objectif enregistré à chaque rechargement. */
  readonly selected = linkedSignal<Goal | null>(() => this.goal.value());

  readonly hasChanges = computed(() => this.selected()?.skillId !== this.goal.value()?.skillId);

  readonly selectedIsKnown = computed(() => {
    const selected = this.selected();
    return selected !== null && this.knownIds().has(selected.skillId);
  });

  readonly saveStatus = signal<SaveStatus>('idle');

  selectDomain(domain: Domain): void {
    this.selectedDomainId.set(domain.id);
  }

  choose(skill: Skill): void {
    this.saveStatus.set('idle');
    this.selected.set({ skillId: skill.id, skillName: skill.name });
  }

  cancel(): void {
    this.saveStatus.set('idle');
    this.selected.set(this.goal.value());
  }

  prerequisiteNames(skill: Skill): string {
    return skill.prerequisiteIds.map((id) => this.skillNames().get(id) ?? `#${id}`).join(', ');
  }

  async save(): Promise<void> {
    const selected = this.selected();
    if (selected === null) {
      return;
    }
    this.saveStatus.set('saving');
    try {
      const saved = await firstValueFrom(this.goalService.setGoal(selected.skillId));
      this.goal.set(saved);
      this.saveStatus.set('saved');
    } catch {
      this.saveStatus.set('error');
    }
  }
}
