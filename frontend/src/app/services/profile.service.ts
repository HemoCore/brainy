import { Injectable, inject } from '@angular/core';
import { HttpClient, httpResource } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserSkill } from '../core/profile/models/user-skill';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8080/api';

  /**
   * Lecture réactive des compétences déclarées.
   * httpResource doit être créé dans un contexte d'injection (champ d'un composant).
   */
  knownSkillsResource() {
    return httpResource<UserSkill[]>(() => `${this.apiUrl}/user/skills`, { defaultValue: [] });
  }

  /** Remplace toute la sélection et renvoie la liste enregistrée. */
  updateKnownSkills(skillIds: number[]): Observable<UserSkill[]> {
    return this.http.put<UserSkill[]>(`${this.apiUrl}/user/skills`, { skillIds });
  }
}
