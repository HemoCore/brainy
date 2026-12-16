import {Component, computed, inject, linkedSignal} from '@angular/core';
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

  readonly domains = this.catalogService.domainsResource();
  readonly selectedDomainId = linkedSignal<number | null>(() => this.domains.value()[0]?.id ?? null);
  readonly selectedDomain = computed(
    () => this.domains.value().find((domain) => domain.id === this.selectedDomainId()) ?? null
  );

  /** Recharge automatiquement les compétences quand le domaine sélectionné change. */
  readonly skills = this.catalogService.skillsOfDomainResource(this.selectedDomainId);

  /** Associe chaque id de compétence à son nom, pour afficher les prérequis. */
  private readonly skillNames = computed(
    () => new Map(this.skills.value().map((skill) => [skill.id, skill.name]))
  );


  selectDomain(domain: Domain): void {
    this.selectedDomainId.set(domain.id);
  }

  prerequisiteNames(skill: Skill): string {
    return skill.prerequisiteIds
      .map((id) => this.skillNames().get(id) ?? `#${id}`)
      .join(', ');
  }
}
