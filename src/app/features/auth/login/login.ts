import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="login-container">
      <h2>Staff & Agent Portal</h2>

      @if (registrationComplete()) {
        <div class="success-banner" role="status">Account created successfully. You can now sign in.</div>
      }

      @if (errorMessage()) {
        <div class="error-banner">{{ errorMessage() }}</div>
      }

      <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
        <div>
          <label for="identifier">Email or phone</label>
          <input id="identifier" type="text" formControlName="identifier"
            autocomplete="username" placeholder="agent@example.com or +254700123456" />
        </div>

        <div>
          <label for="password">Password</label>
          <input id="password" type="password" formControlName="password" />
        </div>

        <button type="submit" [disabled]="loginForm.invalid || isLoading()">
          {{ isLoading() ? 'Signing in...' : 'Sign In' }}
        </button>
      </form>
      <p>New to Neokazi? <a routerLink="/register">Create an account</a></p>
    </div>
  `,
  styles: [`
    .login-container { max-width: 380px; margin: 4rem auto; font-family: sans-serif; }
    form { display: flex; flex-direction: column; gap: 1rem; }
    input { width: 100%; padding: 0.5rem; margin-top: 0.25rem; box-sizing: border-box; }
    button { padding: 0.75rem; cursor: pointer; }
    .error-banner { background: #fee2e2; color: #b91c1c; padding: 0.75rem; margin-bottom: 1rem; }
    .success-banner { background: #dcfce7; color: #166534; padding: 0.75rem; margin-bottom: 1rem; }
  `]
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  registrationComplete = signal(this.route.snapshot.queryParamMap.get('registered') === '1');

  loginForm = this.fb.nonNullable.group({
    identifier: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  constructor() {
    const email = this.route.snapshot.queryParamMap.get('email');
    if (email) this.loginForm.controls.identifier.setValue(email);
  }

  onSubmit() {
    if (this.loginForm.invalid) return;

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.authService.login(this.loginForm.getRawValue()).subscribe({
      next: (user) => {
        this.isLoading.set(false);
        if (user?.role === 'ADMIN') {
          this.router.navigate(['/admin', 'overview']);
        } else if (user?.role === 'AGENT') {
          this.router.navigate(['/workspace']);
        } else {
          this.errorMessage.set('Sign-in succeeded, but no role was found in your account profile or access token. The backend must provide a role for role-based routing.');
          this.router.navigate(['/properties']);
        }
      },
      error: (err) => {
        this.isLoading.set(false);
        const message = err.error?.message;
        this.errorMessage.set(Array.isArray(message)
          ? message.join(' ')
          : message || 'Invalid email/phone or password');
      }
    });
  }
}
