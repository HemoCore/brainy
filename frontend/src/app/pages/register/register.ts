import { Component, inject } from '@angular/core';
import { FormField, FormRoot } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { FieldError } from '../shared/field-error';
import { RegisterViewModel } from './register.viewmodel';

@Component({
  selector: 'app-register',
  imports: [FieldError, FormField, FormRoot, RouterLink],
  templateUrl: './register.html',
  styleUrl: '../shared/auth-page.scss',
  providers: [RegisterViewModel]
})
export class RegisterPage {
  protected readonly vm = inject(RegisterViewModel);
}
