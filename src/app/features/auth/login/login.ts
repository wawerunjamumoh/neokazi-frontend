import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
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
