import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [ReactiveFormsModule, RouterLink],
    templateUrl: './register.html',
    styleUrl: './register.css'
})
export class RegisterComponent {
    private readonly fb = inject(FormBuilder);
    private readonly auth = inject(AuthService);
    private readonly router = inject(Router);

    readonly isLoading = signal(false);
    readonly errorMessage = signal<string | null>(null);

    readonly registerForm = this.fb.nonNullable.group({
        name: ['', [Validators.required, Validators.maxLength(150)]],
        email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
        phone: ['', [Validators.maxLength(30)]],
        role: ['USER' as 'USER' | 'AGENT', Validators.required],
        password: ['', [
            Validators.required,
            Validators.minLength(8),
            Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).+$/)
        ]],
        acceptedTerms: [false, Validators.requiredTrue]
    });

    onSubmit(): void {
        if (this.registerForm.invalid || this.isLoading()) {
            this.registerForm.markAllAsTouched();
            return;
        }

        this.isLoading.set(true);
        this.errorMessage.set(null);
        const formValue = this.registerForm.getRawValue();
        const payload = {
            name: formValue.name.trim(),
            email: formValue.email.trim(),
            ...(formValue.phone.trim() ? { phone: formValue.phone.trim() } : {}),
            password: formValue.password,
            role: formValue.role,
            acceptedTerms: true as const
        };

        this.auth.register(payload).subscribe({
            next: () => {
                this.isLoading.set(false);
                this.router.navigate(['/login'], {
                    queryParams: { registered: '1', email: payload.email }
                });
            },
            error: (error) => {
                this.isLoading.set(false);
                const message = error.error?.message;
                this.errorMessage.set(Array.isArray(message)
                    ? message.join(' ')
                    : message || 'Unable to create your account. Please try again.');
            }
        });
    }
}