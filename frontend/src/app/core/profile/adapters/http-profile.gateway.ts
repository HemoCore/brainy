import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../../shared/adapters/api-url';
import { fromHttp } from '../../shared/adapters/http-error';
import { UserSkill } from '../models/user-skill';
import { ProfileGateway } from '../ports/profile.gateway';

@Injectable()
export class HttpProfileGateway extends ProfileGateway {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);

  getKnownSkills(): Promise<UserSkill[]> {
    return fromHttp(this.http.get<UserSkill[]>(`${this.apiUrl}/user/skills`));
  }

  setKnownSkills(skillIds: number[]): Promise<UserSkill[]> {
    return fromHttp(this.http.put<UserSkill[]>(`${this.apiUrl}/user/skills`, { skillIds }));
  }
}