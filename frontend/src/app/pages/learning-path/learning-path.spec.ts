import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { LearningPathPage } from './learning-path';
import { LearningPath } from '../../models/learning-path';

const URL = 'http://localhost:8080/api/user/learning-path';

/** Parcours réduit à l'objectif (prérequis déjà maîtrisés). */
const ONLY_GOAL: LearningPath['steps'] = [{ order: 1, skillId: 5, name: 'Angular' }];

const ANGULAR_PATH: LearningPath = {
  goal: { id: 5, name: 'Angular' },
  goalReached: false,
  steps: [
    { order: 1, skillId: 3, name: 'JavaScript' },
    { order: 2, skillId: 4, name: 'TypeScript' },
    { order: 3, skillId: 5, name: 'Angular' }
  ]
};

describe('LearningPathPage', () => {
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [LearningPathPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  function create() {
    const fixture = TestBed.createComponent(LearningPathPage);
    TestBed.tick();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  /** Texte de chaque étape, morceaux séparés par un espace (ex. « 1 JavaScript »). */
  const stepTexts = (element: HTMLElement) =>
    [...element.querySelectorAll('.steps li')].map((li) =>
      [...li.children]
        .filter((part) => !part.classList.contains('courses-link'))
        .map((part) => part.textContent?.trim())
        .join(' ')
    );

  it('shows a loading message until the path arrives', async () => {
    const { fixture, element } = create();
    // whenStable() attendrait la requête en cours : on force seulement le rendu.
    fixture.detectChanges();

    expect(element.textContent).toContain('Calcul de votre parcours');
    httpMock.expectOne(URL).flush(ANGULAR_PATH);
    await fixture.whenStable();
    expect(element.textContent).not.toContain('Calcul de votre parcours');
  });

  it('lists the steps in order and marks the goal', async () => {
    const { fixture, element } = create();
    httpMock.expectOne(URL).flush(ANGULAR_PATH);
    await fixture.whenStable();

    expect(element.querySelector('.goal')?.textContent).toContain('Angular');
    expect(element.querySelector('.count')?.textContent).toContain('3 étapes');
    expect(stepTexts(element)).toEqual(['1 JavaScript', '2 TypeScript', '3 Angular Objectif']);
    expect(element.querySelector('.steps li.final')?.textContent).toContain('Angular');
  });

  it('uses the singular for a single step', async () => {
    const { fixture, element } = create();
    httpMock.expectOne(URL).flush({ ...ANGULAR_PATH, steps: ONLY_GOAL });
    await fixture.whenStable();

    expect(element.querySelector('.count')?.textContent).toContain('1 étape pour');
  });

  it('tells the learner when the goal is already reached', async () => {
    const { fixture, element } = create();
    httpMock.expectOne(URL).flush({ goal: { id: 5, name: 'Angular' }, goalReached: true, steps: [] });
    await fixture.whenStable();

    expect(element.querySelector('.success')?.textContent).toContain('Vous maîtrisez déjà Angular');
    expect(element.querySelector('.success a')?.getAttribute('href')).toBe('/goal');
    expect(element.querySelector('.steps')).toBeNull();
  });

  it('asks to define a goal first when the API answers 409', async () => {
    const { fixture, element } = create();
    httpMock.expectOne(URL).flush(
      { status: 409, detail: 'User 1 has no goal defined' },
      { status: 409, statusText: 'Conflict' }
    );
    await fixture.whenStable();

    expect(element.querySelector('.notice')?.textContent).toContain("pas encore d'objectif");
    expect(element.querySelector('.notice a')?.getAttribute('href')).toBe('/goal');
    expect(element.querySelector('.error')).toBeNull();
  });

  it('shows a generic error when the back-end fails', async () => {
    const { fixture, element } = create();
    httpMock.expectOne(URL).flush(null, { status: 500, statusText: 'Server Error' });
    await fixture.whenStable();

    expect(element.querySelector('.error')?.textContent).toContain('Impossible de calculer votre parcours');
    expect(element.querySelector('.notice')).toBeNull();
  });

  it('recomputes the path on demand', async () => {
    const { fixture, element } = create();
    httpMock.expectOne(URL).flush(ANGULAR_PATH);
    await fixture.whenStable();

    element.querySelector<HTMLButtonElement>('.recompute')!.click();
    TestBed.tick();
    httpMock.expectOne(URL).flush({ ...ANGULAR_PATH, steps: ONLY_GOAL });
    await fixture.whenStable();

    expect(stepTexts(element)).toEqual(['1 Angular Objectif']);
  });

  it('links each step to the courses of its skill', async () => {
    const { fixture, element } = create();
    httpMock.expectOne(URL).flush(ANGULAR_PATH);
    await fixture.whenStable();

    const links = [...element.querySelectorAll('.steps .courses-link')].map((link) =>
      link.getAttribute('href')
    );
    expect(links).toEqual([
      '/skills/3/courses?name=JavaScript',
      '/skills/4/courses?name=TypeScript',
      '/skills/5/courses?name=Angular'
    ]);
  });
});
