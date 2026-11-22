import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="login-container">
      <h2>Staff & Agent Portal</h2>

      @if (errorMessage()) {
        <div class="error-banner">{{ errorMessage() }}</div>
      }

      <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
        <div>
          <label for="email">Email</label>
          <input id="email" type="email" formControlName="email" placeholder="agent@example.com" />
        </div>

        <div>
          <label for="password">Password</label>
          <input id="password" type="password" formControlName="password" />
        </div>

        <button type="submit" [disabled]="loginForm.invalid || isLoading()">
          {{ isLoading() ? 'Signing in...' : 'Sign In' }}
        </button>
      </form>
    </div>
  `,
  styles: [`
    .login-container { max-width: 380px; margin: 4rem auto; font-family: sans-serif; }
    form { display: flex; flex-direction: column; gap: 1rem; }
    input { width: 100%; padding: 0.5rem; margin-top: 0.25rem; box-sizing: border-box; }
    button { padding: 0.75rem; cursor: pointer; }
    .error-banner { background: #fee2e2; color: #b91c1c; padding: 0.75rem; margin-bottom: 1rem; }
  `]
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  onSubmit() {
    if (this.loginForm.invalid) return;

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.authService.login(this.loginForm.getRawValue()).subscribe({
      next: (user) => {
        this.isLoading.set(false);
        // Route based on user role!
        if (user?.role === 'ADMIN') {
          this.router.navigate(['/admin']);
        } else {
          this.router.navigate(['/workspace']);
        }
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.error?.message || 'Invalid email or password');
      }
    });
  }
}
