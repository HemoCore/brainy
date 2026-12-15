import { Injectable, inject } from '@angular/core';
import { HttpClient, httpResource } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Domain } from '../models/domain';
import { Skill } from '../models/skill';

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8080/api';

  getDomains(): Observable<Domain[]> {
    return this.http.get<Domain[]>(`${this.apiUrl}/domains`);
  }

  getSkillsOfDomain(domainId: number): Observable<Skill[]> {
    return this.http.get<Skill[]>(`${this.apiUrl}/domains/${domainId}/skills`);
  }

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
