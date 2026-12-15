import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProfilePage } from './profile';

const API = 'http://localhost:8080/api';

describe('ProfilePage', () => {
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ProfilePage],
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

  async function renderWithSavedSkills() {
    const fixture = TestBed.createComponent(ProfilePage);
    TestBed.tick();
    httpMock.expectOne(`${API}/user/skills`).flush([{ id: 1, name: 'HTML' }]);
    httpMock.expectOne(`${API}/domains`).flush([{ id: 1, name: 'Développement web' }]);
    await settle();
    httpMock.expectOne(`${API}/domains/1/skills`).flush([
      { id: 1, name: 'HTML', description: 'Balises', prerequisiteIds: [] },
      { id: 2, name: 'CSS', description: 'Styles', prerequisiteIds: [1] }
    ]);
    await fixture.whenStable();
    return fixture;
  }

  function checkboxes(element: HTMLElement): HTMLInputElement[] {
    return [...element.querySelectorAll<HTMLInputElement>('input[type=checkbox]')];
  }

  function button(element: HTMLElement, label: string): HTMLButtonElement {
    return [...element.querySelectorAll<HTMLButtonElement>('.actions button')].find((b) =>
      b.textContent?.includes(label)
    )!;
  }

  it('pre-checks the skills already saved', async () => {
    const fixture = await renderWithSavedSkills();
    const element = fixture.nativeElement as HTMLElement;

    expect(checkboxes(element).map((box) => box.checked)).toEqual([true, false]);
    expect(element.querySelector('.chips')?.textContent).toContain('HTML');
    expect(button(element, 'Enregistrer').disabled).toBe(true);
  });

  it('saves the new selection', async () => {
    const fixture = await renderWithSavedSkills();
    const element = fixture.nativeElement as HTMLElement;

    checkboxes(element)[1].click();
    await fixture.whenStable();
    button(element, 'Enregistrer').click();

    const request = httpMock.expectOne(`${API}/user/skills`);
    expect(request.request.method).toBe('PUT');
    expect([...request.request.body.skillIds].sort()).toEqual([1, 2]);
    request.flush([
      { id: 2, name: 'CSS' },
      { id: 1, name: 'HTML' }
    ]);
    await fixture.whenStable();

    expect(element.querySelector('.status')?.textContent).toContain('Profil enregistré');
    expect(button(element, 'Enregistrer').disabled).toBe(true);
  });

  it('cancel restores the saved selection', async () => {
    const fixture = await renderWithSavedSkills();
    const element = fixture.nativeElement as HTMLElement;

    checkboxes(element)[0].click();
    await fixture.whenStable();
    expect(checkboxes(element)[0].checked).toBe(false);

    button(element, 'Annuler').click();
    await fixture.whenStable();
    expect(checkboxes(element)[0].checked).toBe(true);
  });
});
