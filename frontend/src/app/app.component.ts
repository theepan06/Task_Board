import { Component } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  template: `
    <header class="topbar">
      <a routerLink="/boards" class="brand display">Kanban</a>
      @if (auth.currentUser(); as user) {
        <div class="who">
          <span>{{ user.displayName }}</span>
          <button (click)="logout()">Log out</button>
        </div>
      }
    </header>
    <main>
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 28px;
      background: var(--panel);
      border-bottom: 1px solid var(--line);
    }
    .brand {
      font-size: 20px;
      font-weight: 700;
      text-decoration: none;
      color: var(--ink);
    }
    .who {
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 14px;
      color: var(--slate);
    }
    .who button {
      border: 1px solid var(--line);
      background: transparent;
      border-radius: 6px;
      padding: 6px 12px;
      font-size: 13px;
      color: var(--ink);
    }
    .who button:hover { border-color: var(--accent); color: var(--accent); }
  `]
})
export class AppComponent {
  constructor(public auth: AuthService) {}

  logout(): void {
    this.auth.logout();
    window.location.href = '/login';
  }
}
