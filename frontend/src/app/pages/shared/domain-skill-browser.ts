import { computed, inject, linkedSignal, resource } from '@angular/core';
import { Domain } from '../../core/catalog/models/domain';
import { Skill } from '../../core/catalog/models/skill';
import { GetDomains } from '../../core/catalog/usecases/get-domains';
import { GetSkillsOfDomain } from '../../core/catalog/usecases/get-skills-of-domain';
import { errorOf, valueOf } from '../../core/shared/result';

/**
 * Domain tabs and the skills of the selected domain, shared by several ViewModels.
 * Create it in a field of a ViewModel (injection context): `readonly browser = new DomainSkillBrowser();`
 */
export class DomainSkillBrowser {
  private readonly getDomains = inject(GetDomains);
  private readonly getSkillsOfDomain = inject(GetSkillsOfDomain);

  private readonly domainsResource = resource({ loader: () => this.getDomains.execute() });

  readonly domains = computed(() => valueOf(this.domainsResource.value(), []));
  readonly domainsLoading = this.domainsResource.isLoading;
  readonly domainsError = computed(() => errorOf(this.domainsResource.value()));

  /** First domain by default, then the one chosen by the learner. */
  readonly selectedDomainId = linkedSignal<number | null>(() => this.domains()[0]?.id ?? null);
  readonly selectedDomain = computed(
    () => this.domains().find((domain) => domain.id === this.selectedDomainId()) ?? null
  );

  /** Reloaded whenever the selected domain changes; idle while none is selected. */
  private readonly skillsResource = resource({
    params: () => this.selectedDomainId() ?? undefined,
    loader: ({ params }) => this.getSkillsOfDomain.execute(params)
  });

  readonly skills = computed(() => valueOf(this.skillsResource.value(), []));
  readonly skillsLoading = this.skillsResource.isLoading;
  readonly skillsError = computed(() => errorOf(this.skillsResource.value()));

  private readonly skillNames = computed(
    () => new Map(this.skills().map((skill) => [skill.id, skill.name]))
  );

  selectDomain(domain: Domain): void {
    this.selectedDomainId.set(domain.id);
  }

  prerequisiteNames(skill: Skill): string {
    return skill.prerequisiteIds.map((id) => this.skillNames().get(id) ?? `#${id}`).join(', ');
  }
}
