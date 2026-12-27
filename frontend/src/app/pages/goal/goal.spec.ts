import { TestBed } from '@angular/core/testing';
import { FakeCatalogGateway } from '../../core/catalog/adapters/fake-catalog.gateway';
import { CatalogGateway } from '../../core/catalog/ports/catalog.gateway';
import { FakeGoalGateway } from '../../core/goal/adapters/fake-goal.gateway';
import { GoalGateway } from '../../core/goal/ports/goal.gateway';
import { FakeProfileGateway } from '../../core/profile/adapters/fake-profile.gateway';
import { ProfileGateway } from '../../core/profile/ports/profile.gateway';
import { GoalPage } from './goal';

describe('GoalPage', () => {
  let goal: FakeGoalGateway;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [GoalPage],
      providers: [
        { provide: CatalogGateway, useClass: FakeCatalogGateway },
        { provide: ProfileGateway, useClass: FakeProfileGateway }, // HTML is already known
        { provide: GoalGateway, useClass: FakeGoalGateway }
      ]
    });
    goal = TestBed.inject(GoalGateway) as FakeGoalGateway;
  });

  async function render() {
    const fixture = TestBed.createComponent(GoalPage);
    await fixture.whenStable();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  const radios = (element: HTMLElement) => [
    ...element.querySelectorAll<HTMLInputElement>('input[type=radio]')
  ];
  const button = (element: HTMLElement, label: string) =>
    [...element.querySelectorAll<HTMLButtonElement>('.actions button')].find((b) =>
      b.textContent?.includes(label)
    )!;

  it('saves a first goal', async () => {
    const { fixture, element } = await render();

    expect(element.querySelector('.current')?.textContent).toContain('Aucun objectif défini');
    expect(button(element, 'Enregistrer').disabled).toBe(true);

    radios(element)[1].click();
    await fixture.whenStable();
    expect(element.querySelector('.current')?.textContent).toContain('Objectif choisi : CSS');

    button(element, 'Enregistrer').click();
    await fixture.whenStable();

    expect(goal.goal).toEqual({ skillId: 2, skillName: 'CSS' });
    expect(element.querySelector('.status')?.textContent).toContain('Objectif enregistré');
    expect(element.querySelector('.current')?.textContent).toContain('Objectif actuel : CSS');
    expect(button(element, 'Enregistrer').disabled).toBe(true);
  });

  it('shows the saved goal, known skills and prerequisites', async () => {
    goal.goal = { skillId: 2, skillName: 'CSS' };
    const { element } = await render();

    expect(radios(element).map((radio) => radio.checked)).toEqual([false, true]);
    expect(element.querySelector('.badge')?.closest('li')?.textContent).toContain('HTML');
    expect(element.textContent).toContain('Prérequis : HTML');
  });

  it('shows an error when the goal cannot be loaded', async () => {
    goal.failure = { kind: 'network' };
    const { element } = await render();

    expect(element.querySelector('.error')?.textContent).toContain(
      'Impossible de charger votre objectif'
    );
  });
});