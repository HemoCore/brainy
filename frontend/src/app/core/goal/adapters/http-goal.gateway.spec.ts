import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_URL } from '../../shared/adapters/api-url';
import { HttpGoalGateway } from './http-goal.gateway';

const API = 'http://test/api';

/** Covers the API contract details the fake cannot see: 204 without body, PUT payload. */
describe('HttpGoalGateway', () => {
  let gateway: HttpGoalGateway;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: API },
        HttpGoalGateway
      ]
    });
    gateway = TestBed.inject(HttpGoalGateway);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('resolves with null when the API answers 204 (no goal yet)', async () => {
    const goal = gateway.getGoal();
    httpMock.expectOne(`${API}/user/goal`).flush(null, { status: 204, statusText: 'No Content' });

    expect(await goal).toBeNull();
  });

  it('sends the chosen skill with PUT and returns the saved goal', async () => {
    const saved = gateway.setGoal(5);
    const request = httpMock.expectOne(`${API}/user/goal`);

    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ skillId: 5 });
    request.flush({ skillId: 5, skillName: 'Angular' });

    expect(await saved).toEqual({ skillId: 5, skillName: 'Angular' });
  });
});