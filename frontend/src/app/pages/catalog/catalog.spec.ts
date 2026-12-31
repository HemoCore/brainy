import { TestBed } from '@angular/core/testing';
import { FakeCatalogGateway } from '../../core/catalog/adapters/fake-catalog.gateway';
import { CatalogGateway } from '../../core/catalog/ports/catalog.gateway';
import { CatalogPage } from './catalog';

describe('CatalogPage', () => {
  let fake: FakeCatalogGateway;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CatalogPage],
      providers: [{ provide: CatalogGateway, useClass: FakeCatalogGateway }]
    });
    fake = TestBed.inject(CatalogGateway) as FakeCatalogGateway;
  });

  async function render() {
    const fixture = TestBed.createComponent(CatalogPage);
    await fixture.whenStable();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  const skillNames = (element: HTMLElement) =>
    [...element.querySelectorAll('.skills h3')].map((h3) => h3.textContent?.trim());

  it('shows the skills of the first domain, then of the chosen one', async () => {
    const { fixture, element } = await render();

    expect(element.querySelector('h2')?.textContent).toContain('Développement web');
    expect(skillNames(element)).toEqual(['HTML', 'CSS']);
    expect(element.querySelector('.prerequisites')?.textContent).toContain('Prérequis : HTML');

    element.querySelectorAll<HTMLButtonElement>('.domains button')[1].click();
    await fixture.whenStable();

    expect(element.querySelector('h2')?.textContent).toContain('Data');
    expect(skillNames(element)).toEqual(['SQL']);
  });

  it('shows an error when the catalog cannot be loaded', async () => {
    fake.failure = { kind: 'network' };
    const { element } = await render();

    expect(element.querySelector('.error')?.textContent).toContain(
      'Impossible de charger le catalogue'
    );
  });
});