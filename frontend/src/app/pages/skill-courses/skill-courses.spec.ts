import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FakeCourseGateway } from '../../core/course/adapters/fake-course.gateway';
import { CourseGateway } from '../../core/course/ports/course.gateway';
import { SkillCoursesPage } from './skill-courses';

describe('SkillCoursesPage', () => {
  let fake: FakeCourseGateway;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [SkillCoursesPage],
      providers: [provideRouter([]), { provide: CourseGateway, useClass: FakeCourseGateway }]
    });
    fake = TestBed.inject(CourseGateway) as FakeCourseGateway;
  });

  async function render(skillId: number, name?: string) {
    const fixture = TestBed.createComponent(SkillCoursesPage);
    fixture.componentRef.setInput('skillId', skillId);
    fixture.componentRef.setInput('name', name);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('lists the courses of the skill with a link to each course', async () => {
    const element = await render(1, 'HTML');

    expect(element.querySelector('h1')?.textContent).toContain('Cours : HTML');
    const links = [...element.querySelectorAll('.courses a')];
    expect(links.map((link) => link.textContent?.trim())).toEqual([
      'Les balises HTML',
      'Les formulaires'
    ]);
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/courses/1', '/courses/2']);
  });

  it('shows an error when the courses cannot be loaded', async () => {
    fake.failure = { kind: 'network' };
    const element = await render(1);

    expect(element.querySelector('.error')?.textContent).toContain(
      'Impossible de charger les cours'
    );
  });
});