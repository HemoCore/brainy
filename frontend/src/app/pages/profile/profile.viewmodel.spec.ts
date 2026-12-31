import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FakeCatalogGateway } from '../../core/catalog/adapters/fake-catalog.gateway';
import { CatalogGateway } from '../../core/catalog/ports/catalog.gateway';
import { FakeProfileGateway } from '../../core/profile/adapters/fake-profile.gateway';
import { ProfileGateway } from '../../core/profile/ports/profile.gateway';
import { ProfileViewModel } from './profile.viewmodel';

describe('ProfileViewModel', () => {
  let profile: FakeProfileGateway;
  let vm: ProfileViewModel;

  const HTML = { id: 1, name: 'HTML' };
  const CSS = { id: 2, name: 'CSS' };

  async function settle() {
    TestBed.tick();
    await TestBed.inject(ApplicationRef).whenStable();
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: CatalogGateway, useClass: FakeCatalogGateway },
        { provide: ProfileGateway, useClass: FakeProfileGateway },
        ProfileViewModel
      ]
    });
    profile = TestBed.inject(ProfileGateway) as FakeProfileGateway;
    vm = TestBed.inject(ProfileViewModel);
    await settle();
  });

  it('starts from the saved skills, without changes', () => {
    expect(vm.selection()).toEqual([HTML]);
    expect(vm.hasChanges()).toBe(false);
  });

  it('has no changes once a toggle is undone', () => {
    vm.toggle(CSS);
    expect(vm.hasChanges()).toBe(true);

    vm.toggle(CSS);
    expect(vm.hasChanges()).toBe(false);
  });

  it('does not save when the profile failed to load, so saved skills are not erased', async () => {
    profile.failure = { kind: 'network' };
    const failedVm = TestBed.runInInjectionContext(() => new ProfileViewModel());
    await settle();
    expect(failedVm.canEdit()).toBe(false);

    profile.failure = null;
    failedVm.toggle(CSS);
    await failedVm.save();

    expect(profile.knownSkills).toEqual([HTML]);
    expect(failedVm.saveStatus()).toBe('idle');
  });

  it('keeps the selection and reports an error when saving fails', async () => {
    vm.toggle(CSS);
    profile.failure = { kind: 'network' };

    await vm.save();

    expect(vm.saveStatus()).toBe('error');
    expect(vm.selectedIds()).toEqual(new Set([1, 2]));
    expect(vm.hasChanges()).toBe(true);
  });
});