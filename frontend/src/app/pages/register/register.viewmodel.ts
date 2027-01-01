import { Injectable, inject, signal } from '@angular/core';
import {
  SchemaPath,
  email,
  form,
  maxLength,
  minLength,
  pattern,
  required,
  validate
} from '@angular/forms/signals';
import { Router } from '@angular/router';
import { Registration } from '../../core/auth/models/registration';
import { LogIn } from '../../core/auth/usecases/log-in';
import { Register } from '../../core/auth/usecases/register';

/** Limit of BCrypt on the back-end: an accented letter counts for two bytes. */
const PASSWORD_MAX_BYTES = 72;

/** Same rules as RegisterRequest on the back-end. */
function notBlank(path: SchemaPath<string>, message: string): void {
  required(path, { message });
  pattern(path, /\S/, { message });
}

@Injectable()
export class RegisterViewModel {
  private readonly register = inject(Register);
  private readonly logIn = inject(LogIn);
  private readonly router = inject(Router);

  /** Why the last attempt failed, or null. An email already used is shown on its field. */
  readonly failure = signal<string | null>(null);

  readonly form = form(
    signal<Registration>({ firstName: '', lastName: '', email: '', password: '', role: 'LEARNER' }),
    (path) => {
      notBlank(path.firstName, 'Indique ton prénom');
      maxLength(path.firstName, 100, { message: '100 caractères maximum' });
      notBlank(path.lastName, 'Indique ton nom');
      maxLength(path.lastName, 100, { message: '100 caractères maximum' });
      required(path.email, { message: 'Indique ton email' });
      email(path.email, { message: "Cet email n'est pas valide" });
      maxLength(path.email, 255, { message: '255 caractères maximum' });
      notBlank(path.password, 'Choisis un mot de passe');
      minLength(path.password, 8, { message: '8 caractères minimum' });
      validate(path.password, ({ value }) =>
        new TextEncoder().encode(value()).length > PASSWORD_MAX_BYTES
          ? { kind: 'passwordTooLong', message: 'Ce mot de passe est trop long' }
          : undefined
      );
    },
    {
      submission: {
        action: async (registration) => {
          this.failure.set(null);
          const { email, password } = registration().value();
          const result = await this.register.execute(registration().value());
          if (result.ok) {
            await this.openSession(email, password);
            return undefined;
          }
          if (result.error.kind === 'conflict') {
            return {
              fieldTree: registration.email,
              kind: 'emailAlreadyUsed',
              message: 'Cet email est déjà utilisé'
            };
          }
          this.failure.set("L'inscription a échoué, réessaie dans un instant.");
          return undefined;
        },
        onInvalid: (registration) =>
          registration().errorSummary()[0]?.fieldTree().focusBoundControl()
      }
    }
  );

  /** The account exists at this point: if the login fails, the user can still log in by hand. */
  private async openSession(email: string, password: string): Promise<void> {
    const result = await this.logIn.execute({ email, password });
    await this.router.navigateByUrl(result.ok ? '/catalog' : '/login');
  }
}
