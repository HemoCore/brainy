import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';
import { AuthGateway } from './core/auth/ports/auth.gateway';
import { SessionStorage } from './core/auth/ports/session.storage';
import { HttpAuthGateway } from './core/auth/adapters/http-auth.gateway';
import { LocalSessionStorage } from './core/auth/adapters/local-session.storage';
import { authInterceptor } from './core/auth/adapters/auth.interceptor';
import { CatalogGateway } from './core/catalog/ports/catalog.gateway';
import { HttpCatalogGateway } from './core/catalog/adapters/http-catalog.gateway';
import { CourseGateway } from './core/course/ports/course.gateway';
import { HttpCourseGateway } from './core/course/adapters/http-course.gateway';
import { ProfileGateway } from './core/profile/ports/profile.gateway';
import { HttpProfileGateway } from './core/profile/adapters/http-profile.gateway';
import { GoalGateway } from './core/goal/ports/goal.gateway';
import { HttpGoalGateway } from './core/goal/adapters/http-goal.gateway';
import { LearningPathGateway } from './core/learning-path/ports/learning-path.gateway';
import { HttpLearningPathGateway } from './core/learning-path/adapters/http-learning-path.gateway';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([authInterceptor])),

    // Ports → adapters
    { provide: AuthGateway, useClass: HttpAuthGateway },
    { provide: SessionStorage, useClass: LocalSessionStorage },
    { provide: CatalogGateway, useClass: HttpCatalogGateway },
    { provide: CourseGateway, useClass: HttpCourseGateway },
    { provide: ProfileGateway, useClass: HttpProfileGateway },
    { provide: GoalGateway, useClass: HttpGoalGateway },
    { provide: LearningPathGateway, useClass: HttpLearningPathGateway }
  ]
};