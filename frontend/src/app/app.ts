import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CurrentSession } from './core/auth/current-session';
import { LogOut } from './core/auth/usecases/log-out';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  private readonly endSession = inject(LogOut);
  private readonly router = inject(Router);

  protected readonly user = inject(CurrentSession).user;

  protected logOut(): void {
    this.endSession.execute();
    void this.router.navigateByUrl('/login');
  }
}
