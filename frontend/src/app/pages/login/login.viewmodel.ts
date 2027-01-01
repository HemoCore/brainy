import { Injectable, inject, signal } from '@angular/core';
import { form, required } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { CurrentSession } from '../../core/auth/current-session';
import { Credentials } from '../../core/auth/models/credentials';
import { LogIn } from '../../core/auth/usecases/log-in';

@Injectable()
export class LoginViewModel {
  private readonly logIn = inject(LogIn);
  private readonly router = inject(Router);

  readonly sessionExpired = inject(CurrentSession).expired;

  /** Why the last attempt failed, or null. */
  readonly failure = signal<string | null>(null);

  readonly form = form(
    signal<Credentials>({ email: '', password: '' }),
    (path) => {
      required(path.email, { message: 'Indique ton email' });
      required(path.password, { message: 'Indique ton mot de passe' });
    },
    {
      submission: {
        action: async (credentials) => {
          this.failure.set(null);
          const result = await this.logIn.execute(credentials().value());
          if (result.ok) {
            await this.router.navigateByUrl('/catalog');
          } else {
            this.failure.set(
              result.error.kind === 'unauthorized'
                ? 'Email ou mot de passe incorrect'
                : 'La connexion a échoué, réessaie dans un instant.'
            );
          }
        },
        onInvalid: (credentials) =>
          credentials().errorSummary()[0]?.fieldTree().focusBoundControl()
      }
    }
  );
}
