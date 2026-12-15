import { Injectable, inject } from '@angular/core';
import { HttpClient, httpResource } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Goal } from '../models/goal';

@Injectable({ providedIn: 'root' })
export class GoalService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8080/api';

  /** Objectif actuel ; vaut null quand l'API répond 204 (pas encore d'objectif). */
  goalResource() {
    return httpResource<Goal | null>(() => `${this.apiUrl}/user/goal`, { defaultValue: null });
  }

  /** Définit ou remplace l'objectif. */
  setGoal(skillId: number): Observable<Goal> {
    return this.http.put<Goal>(`${this.apiUrl}/user/goal`, { skillId });
  }
}
