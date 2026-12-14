import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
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
}
