import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../../shared/adapters/api-url';
import { fromHttp } from '../../shared/adapters/http-error';
import { Domain } from '../models/domain';
import { Skill } from '../models/skill';
import { CatalogGateway } from '../ports/catalog.gateway';

@Injectable()
export class HttpCatalogGateway extends CatalogGateway {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);

  getDomains(): Promise<Domain[]> {
    return fromHttp(this.http.get<Domain[]>(`${this.apiUrl}/domains`));
  }

  getSkillsOfDomain(domainId: number): Promise<Skill[]> {
    return fromHttp(this.http.get<Skill[]>(`${this.apiUrl}/domains/${domainId}/skills`));
  }
}