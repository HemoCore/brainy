import { Component, inject } from '@angular/core';
import { FormField, FormRoot } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { FieldError } from '../shared/field-error';
import { LoginViewModel } from './login.viewmodel';

@Component({
  selector: 'app-login',
  imports: [FieldError, FormField, FormRoot, RouterLink],
  templateUrl: './login.html',
  styleUrl: '../shared/auth-page.scss',
  providers: [LoginViewModel]
})
export class LoginPage {
  protected readonly vm = inject(LoginViewModel);
}
