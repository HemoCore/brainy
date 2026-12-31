import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FakeCourseGateway } from '../../core/course/adapters/fake-course.gateway';
import { CourseGateway } from '../../core/course/ports/course.gateway';
import { CoursePage } from './course';

describe('CoursePage', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CoursePage],
      providers: [provideRouter([]), { provide: CourseGateway, useClass: FakeCourseGateway }]
    });
  });

  async function render(id: number) {
    const fixture = TestBed.createComponent(CoursePage);
    fixture.componentRef.setInput('id', id);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the title and the content of the course', async () => {
    const element = await render(1);

    expect(element.querySelector('h1')?.textContent).toContain('Les balises HTML');
    expect(element.querySelector('.content')?.textContent).toContain('faite de balises');
  });

  it('says when the course does not exist', async () => {
    const element = await render(99);

    expect(element.querySelector('.error')?.textContent).toContain("Ce cours n'existe pas");
  });
});