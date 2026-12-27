import { Component, inject } from '@angular/core';
import { ProfileViewModel } from './profile.viewmodel';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
  providers: [ProfileViewModel]
})
export class ProfilePage {
  protected readonly vm = inject(ProfileViewModel);
}