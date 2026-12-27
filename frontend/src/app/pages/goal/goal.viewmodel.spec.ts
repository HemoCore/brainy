import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FakeCatalogGateway } from '../../core/catalog/adapters/fake-catalog.gateway';
import { CatalogGateway } from '../../core/catalog/ports/catalog.gateway';
import { FakeGoalGateway } from '../../core/goal/adapters/fake-goal.gateway';
import { GoalGateway } from '../../core/goal/ports/goal.gateway';
import { FakeProfileGateway } from '../../core/profile/adapters/fake-profile.gateway';
import { ProfileGateway } from '../../core/profile/ports/profile.gateway';
import { GoalViewModel } from './goal.viewmodel';

describe('GoalViewModel', () => {
  let goal: FakeGoalGateway;
  let vm: GoalViewModel;

  const HTML = { id: 1, name: 'HTML', description: 'Balises', prerequisiteIds: [] };
  const CSS = { id: 2, name: 'CSS', description: 'Styles', prerequisiteIds: [1] };

  async function settle() {
    TestBed.tick();
    await TestBed.inject(ApplicationRef).whenStable();
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: CatalogGateway, useClass: FakeCatalogGateway },
        { provide: ProfileGateway, useClass: FakeProfileGateway }, // HTML is already known
        { provide: GoalGateway, useClass: FakeGoalGateway },
        GoalViewModel
      ]
    });
    goal = TestBed.inject(GoalGateway) as FakeGoalGateway;
    goal.goal = { skillId: 2, skillName: 'CSS' };
    vm = TestBed.inject(GoalViewModel);
    await settle();
  });

  it('starts from the saved goal, without changes', () => {
    expect(vm.selected()).toEqual({ skillId: 2, skillName: 'CSS' });
    expect(vm.hasChanges()).toBe(false);
  });

  it('warns when the chosen skill is already known', () => {
    vm.choose(HTML);

    expect(vm.hasChanges()).toBe(true);
    expect(vm.selectedIsKnown()).toBe(true);
  });

  it('cancel restores the saved goal', () => {
    vm.choose(HTML);
    vm.cancel();

    expect(vm.selected()).toEqual({ skillId: 2, skillName: 'CSS' });
    expect(vm.hasChanges()).toBe(false);
  });

  it('keeps the choice and reports an error when saving fails', async () => {
    vm.choose(HTML);
    goal.failure = { kind: 'network' };

    await vm.save();

    expect(vm.saveStatus()).toBe('error');
    expect(vm.selected()?.skillId).toBe(HTML.id);
    expect(vm.browser.prerequisiteNames(CSS)).toBe('HTML');
  });
});