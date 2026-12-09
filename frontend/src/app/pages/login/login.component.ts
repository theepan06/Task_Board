import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="wrap">
      <div class="card">
        <h1 class="display">{{ mode() === 'login' ? 'Welcome back' : 'Create your account' }}</h1>
        <p class="sub">Plan work together on shared boards.</p>

        @if (mode() === 'register') {
          <label>Name</label>
          <input [(ngModel)]="displayName" placeholder="Ada Lovelace">
        }

        <label>Email</label>
        <input [(ngModel)]="email" placeholder="you&#64;example.com" type="email">

        <label>Password</label>
        <input [(ngModel)]="password" placeholder="••••••••" type="password">

        @if (error()) {
          <p class="error">{{ error() }}</p>
        }

        <button class="primary" (click)="submit()">{{ mode() === 'login' ? 'Log in' : 'Sign up' }}</button>

        <p class="switch">
          @if (mode() === 'login') {
            No account? <a (click)="mode.set('register')">Create one</a>
          } @else {
            Already have an account? <a (click)="mode.set('login')">Log in</a>
          }
        </p>
      </div>
    </div>
  `,
  styles: [`
    .wrap {
      min-height: calc(100vh - 65px);
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--paper);
    }
    .card {
      width: 340px;
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 32px;
    }
    h1 { margin: 0 0 4px; font-size: 24px; }
    .sub { margin: 0 0 20px; color: var(--slate); font-size: 14px; }
    label { display: block; font-size: 13px; color: var(--slate); margin: 14px 0 6px; }
    input {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid var(--line);
      border-radius: 8px;
      font-size: 14px;
      font-family: var(--font-body);
    }
    input:focus { outline: none; border-color: var(--accent); }
    .primary {
      width: 100%;
      margin-top: 22px;
      padding: 11px;
      background: var(--accent);
      color: white;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      font-size: 14px;
    }
    .error { color: #b3413a; font-size: 13px; margin: 10px 0 0; }
    .switch { margin-top: 16px; font-size: 13px; color: var(--slate); text-align: center; }
    .switch a { color: var(--accent); cursor: pointer; font-weight: 500; }
  `]
})
export class LoginComponent {
  mode = signal<'login' | 'register'>('login');
  email = '';
  password = '';
  displayName = '';
  error = signal('');

  constructor(private auth: AuthService, private router: Router) {}

  submit(): void {
    this.error.set('');
    const onError = (err: any) => this.error.set(err?.error ?? 'Something went wrong');
    const onSuccess = () => this.router.navigate(['/boards']);

    if (this.mode() === 'login') {
      this.auth.login(this.email, this.password).subscribe({ next: onSuccess, error: onError });
    } else {
      this.auth.register(this.email, this.displayName, this.password).subscribe({ next: onSuccess, error: onError });
    }
  }
}
