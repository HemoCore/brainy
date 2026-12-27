import { Injectable, inject } from '@angular/core';
import { HttpClient, httpResource } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Domain } from '../core/catalog/models/domain';
import { Skill } from '../core/catalog/models/skill';

@Injectable({ providedIn: 'root' })
export class CatalogService {

  private readonly apiUrl = 'http://localhost:8080/api';

  /** Domaines en lecture réactive (à créer dans un contexte d'injection). */
  domainsResource() {
    return httpResource<Domain[]>(() => `${this.apiUrl}/domains`, { defaultValue: [] });
  }

  /** Compétences du domaine choisi, rechargées dès que domainId change ; rien n'est demandé tant qu'il vaut null. */
  skillsOfDomainResource(domainId: () => number | null) {
    return httpResource<Skill[]>(
      () => {
        const id = domainId();
        return id === null ? undefined : `${this.apiUrl}/domains/${id}/skills`;
      },
      { defaultValue: [] }
    );
  }
}
