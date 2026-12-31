import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FakeLearningPathGateway } from '../../core/learning-path/adapters/fake-learning-path.gateway';
import { LearningPathGateway } from '../../core/learning-path/ports/learning-path.gateway';
import { LearningPathPage } from './learning-path';

describe('LearningPathPage', () => {
  let fake: FakeLearningPathGateway;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [LearningPathPage],
      providers: [
        provideRouter([]),
        { provide: LearningPathGateway, useClass: FakeLearningPathGateway }
      ]
    });
    fake = TestBed.inject(LearningPathGateway) as FakeLearningPathGateway;
  });

  async function render() {
    const fixture = TestBed.createComponent(LearningPathPage);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('lists the steps in order, marks the goal and links each step to its courses', async () => {
    const element = await render();

    expect(element.querySelector('.goal')?.textContent).toContain('CSS');
    expect(element.querySelector('.count')?.textContent).toContain('2 étapes');
    expect(
      [...element.querySelectorAll('.steps .name')].map((name) => name.textContent?.trim())
    ).toEqual(['HTML', 'CSS']);
    expect(element.querySelector('.steps li.final')?.textContent).toContain('Objectif');
    expect(
      [...element.querySelectorAll('.steps .courses-link')].map((link) => link.getAttribute('href'))
    ).toEqual(['/skills/1/courses?name=HTML', '/skills/2/courses?name=CSS']);
  });

  it('tells the learner when the goal is already reached', async () => {
    fake.path = { goal: { id: 2, name: 'CSS' }, goalReached: true, steps: [] };
    const element = await render();

    expect(element.querySelector('.success')?.textContent).toContain('Vous maîtrisez déjà CSS');
    expect(element.querySelector('.success a')?.getAttribute('href')).toBe('/goal');
    expect(element.querySelector('.steps')).toBeNull();
  });

  it('asks to define a goal first when there is none', async () => {
    fake.path = null;
    const element = await render();

    expect(element.querySelector('.notice')?.textContent).toContain("pas encore d'objectif");
    expect(element.querySelector('.notice a')?.getAttribute('href')).toBe('/goal');
    expect(element.querySelector('.error')).toBeNull();
  });

  it('shows a generic error when the path cannot be computed', async () => {
    fake.failure = { kind: 'unknown' };
    const element = await render();

    expect(element.querySelector('.error')?.textContent).toContain(
      'Impossible de calculer votre parcours'
    );
    expect(element.querySelector('.notice')).toBeNull();
  });
});