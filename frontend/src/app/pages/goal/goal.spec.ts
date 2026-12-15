import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { GoalPage } from './goal';

const API = 'http://localhost:8080/api';

describe('GoalPage', () => {
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [GoalPage],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  /** httpResource publie ses réponses de façon asynchrone : on laisse passer un tour puis on relance les effets. */
  async function settle() {
    await new Promise((resolve) => setTimeout(resolve));
    TestBed.tick();
  }

  async function render(goal: { skillId: number; skillName: string } | null) {
    const fixture = TestBed.createComponent(GoalPage);
    TestBed.tick();
    const goalRequest = httpMock.expectOne(`${API}/user/goal`);
    if (goal === null) {
      goalRequest.flush(null, { status: 204, statusText: 'No Content' });
    } else {
      goalRequest.flush(goal);
    }
    httpMock.expectOne(`${API}/user/skills`).flush([{ id: 1, name: 'HTML' }]);
    httpMock.expectOne(`${API}/domains`).flush([{ id: 1, name: 'Développement web' }]);
    await settle();
    httpMock.expectOne(`${API}/domains/1/skills`).flush([
      { id: 1, name: 'HTML', description: 'Balises', prerequisiteIds: [] },
      { id: 5, name: 'Angular', description: 'Framework', prerequisiteIds: [1] }
    ]);
    await fixture.whenStable();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  const radios = (element: HTMLElement) => [...element.querySelectorAll<HTMLInputElement>('input[type=radio]')];
  const button = (element: HTMLElement, label: string) =>
    [...element.querySelectorAll<HTMLButtonElement>('.actions button')].find((b) => b.textContent?.includes(label))!;

  it('says when there is no goal yet', async () => {
    const { element } = await render(null);

    expect(element.querySelector('.current')?.textContent).toContain('Aucun objectif défini');
    expect(radios(element).some((radio) => radio.checked)).toBe(false);
    expect(button(element, 'Enregistrer').disabled).toBe(true);
  });

  it('shows the saved goal, known skills and prerequisites', async () => {
    const { element } = await render({ skillId: 5, skillName: 'Angular' });

    expect(element.querySelector('.current')?.textContent).toContain('Angular');
    expect(radios(element).map((radio) => radio.checked)).toEqual([false, true]);
    expect(element.querySelector('.badge')?.closest('li')?.textContent).toContain('HTML');
    expect(element.textContent).toContain('Prérequis : HTML');
  });

  it('saves a new goal', async () => {
    const { fixture, element } = await render(null);

    radios(element)[1].click();
    await fixture.whenStable();
    expect(element.querySelector('.current')?.textContent).toContain('Objectif choisi : Angular');
    button(element, 'Enregistrer').click();

    const request = httpMock.expectOne(`${API}/user/goal`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ skillId: 5 });
    request.flush({ skillId: 5, skillName: 'Angular' });
    await fixture.whenStable();

    expect(element.querySelector('.status')?.textContent).toContain('Objectif enregistré');
    expect(element.querySelector('.current')?.textContent).toContain('Objectif actuel : Angular');
    expect(button(element, 'Enregistrer').disabled).toBe(true);
  });

  it('warns when the chosen skill is already known', async () => {
    const { fixture, element } = await render(null);

    radios(element)[0].click();
    await fixture.whenStable();

    expect(element.querySelector('.warning')?.textContent).toContain('déjà déclaré maîtriser HTML');
  });

  it('cancel restores the saved goal', async () => {
    const { fixture, element } = await render({ skillId: 5, skillName: 'Angular' });

    radios(element)[0].click();
    await fixture.whenStable();
    button(element, 'Annuler').click();
    await fixture.whenStable();

    expect(radios(element).map((radio) => radio.checked)).toEqual([false, true]);
  });
});
