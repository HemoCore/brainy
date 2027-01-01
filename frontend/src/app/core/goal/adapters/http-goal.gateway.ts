import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../../shared/adapters/api-url';
import { fromHttp } from '../../shared/adapters/http-error';
import { Goal } from '../models/goal';
import { GoalGateway } from '../ports/goal.gateway';

@Injectable()
export class HttpGoalGateway extends GoalGateway {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);

  /** The API answers 204 with an empty body when there is no goal: HttpClient gives null. */
  getGoal(): Promise<Goal | null> {
    return fromHttp(this.http.get<Goal | null>(`${this.apiUrl}/user/goal`));
  }

  setGoal(skillId: number): Promise<Goal> {
    return fromHttp(this.http.put<Goal>(`${this.apiUrl}/user/goal`, { skillId }));
  }
}