import { Component, computed, inject, signal } from '@angular/core';
import { CatalogService } from '../../services/catalog.service';
import { Domain } from '../../models/domain';
import { Skill } from '../../models/skill';

@Component({
  selector: 'app-catalog',
  templateUrl: './catalog.html',
  styleUrl: './catalog.scss'
})
export class CatalogPage {
  private readonly catalogService = inject(CatalogService);

  readonly domains = signal<Domain[]>([]);
  readonly selectedDomain = signal<Domain | null>(null);
  readonly skills = signal<Skill[]>([]);
  readonly loadingSkills = signal(false);
  readonly error = signal<string | null>(null);

  private readonly skillNames = computed(
    () => new Map(this.skills().map((skill) => [skill.id, skill.name]))
  );

  constructor() {
    this.catalogService.getDomains().subscribe({
      next: (domains) => {
        this.domains.set(domains);
        if (domains.length > 0) {
          this.selectDomain(domains[0]);
        }
      },
      error: () => this.error.set('Impossible de charger le catalogue. Vérifiez que le back-end tourne sur le port 8080.')
    });
  }

  selectDomain(domain: Domain): void {
    this.selectedDomain.set(domain);
    this.loadingSkills.set(true);
    this.catalogService.getSkillsOfDomain(domain.id).subscribe({
      next: (skills) => {
        this.skills.set(skills);
        this.loadingSkills.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger les compétences de ce domaine.');
        this.loadingSkills.set(false);
      }
    });
  }

  prerequisiteNames(skill: Skill): string {
    return skill.prerequisiteIds
      .map((id) => this.skillNames().get(id) ?? `#${id}`)
      .join(', ');
  }
}
