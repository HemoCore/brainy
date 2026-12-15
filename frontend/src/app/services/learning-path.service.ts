import { Injectable } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { LearningPath } from '../models/learning-path';

@Injectable({ providedIn: 'root' })
export class LearningPathService {
  private readonly apiUrl = 'http://localhost:8080/api';

  /**
   * Parcours calculé par le back-end à partir du profil et de l'objectif.
   * Erreur 409 si aucun objectif n'est défini. À créer dans un contexte d'injection.
   */
  learningPathResource() {
    return httpResource<LearningPath>(() => `${this.apiUrl}/user/learning-path`);
  }
}
