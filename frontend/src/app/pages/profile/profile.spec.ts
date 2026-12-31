import { TestBed } from '@angular/core/testing';
import { FakeCatalogGateway } from '../../core/catalog/adapters/fake-catalog.gateway';
import { CatalogGateway } from '../../core/catalog/ports/catalog.gateway';
import { FakeProfileGateway } from '../../core/profile/adapters/fake-profile.gateway';
import { ProfileGateway } from '../../core/profile/ports/profile.gateway';
import { ProfilePage } from './profile';

describe('ProfilePage', () => {
  let profile: FakeProfileGateway;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ProfilePage],
      providers: [
        { provide: CatalogGateway, useClass: FakeCatalogGateway },
        { provide: ProfileGateway, useClass: FakeProfileGateway }
      ]
    });
    profile = TestBed.inject(ProfileGateway) as FakeProfileGateway;
  });

  async function render() {
    const fixture = TestBed.createComponent(ProfilePage);
    await fixture.whenStable();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  const checkboxes = (element: HTMLElement) => [
    ...element.querySelectorAll<HTMLInputElement>('input[type=checkbox]')
  ];
  const button = (element: HTMLElement, label: string) =>
    [...element.querySelectorAll<HTMLButtonElement>('.actions button')].find((b) =>
      b.textContent?.includes(label)
    )!;

  it('pre-checks the saved skills, then saves the new selection', async () => {
    const { fixture, element } = await render();

    expect(checkboxes(element).map((box) => box.checked)).toEqual([true, false]);
    expect(element.querySelector('.chips')?.textContent).toContain('HTML');
    expect(button(element, 'Enregistrer').disabled).toBe(true);

    checkboxes(element)[1].click();
    await fixture.whenStable();
    button(element, 'Enregistrer').click();
    await fixture.whenStable();

    expect(profile.knownSkills.map((skill) => skill.id).sort()).toEqual([1, 2]);
    expect(element.querySelector('.status')?.textContent).toContain('Profil enregistré');
    expect(button(element, 'Enregistrer').disabled).toBe(true);
  });

  it('cancel restores the saved selection', async () => {
    const { fixture, element } = await render();

    checkboxes(element)[0].click();
    await fixture.whenStable();
    expect(checkboxes(element)[0].checked).toBe(false);

    button(element, 'Annuler').click();
    await fixture.whenStable();
    expect(checkboxes(element)[0].checked).toBe(true);
  });

  it('shows an error and blocks editing when the profile cannot be loaded', async () => {
    profile.failure = { kind: 'network' };
    const { element } = await render();

    expect(element.querySelector('.error')?.textContent).toContain(
      'Impossible de charger votre profil'
    );
    expect(checkboxes(element).length).toBeGreaterThan(0);
    expect(checkboxes(element).every((box) => box.disabled)).toBe(true);
    expect(button(element, 'Enregistrer').disabled).toBe(true);
  });
});