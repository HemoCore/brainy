import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../../shared/adapters/api-url';
import { fromHttp } from '../../shared/adapters/http-error';
import { LearningPath } from '../models/learning-path';
import { LearningPathGateway } from '../ports/learning-path.gateway';

@Injectable()
export class HttpLearningPathGateway extends LearningPathGateway {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);

  /** The API answers 409 when no goal is defined, which becomes a 'conflict' error. */
  getLearningPath(): Promise<LearningPath> {
    return fromHttp(this.http.get<LearningPath>(`${this.apiUrl}/user/learning-path`));
  }
}