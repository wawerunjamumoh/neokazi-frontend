import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/auth/auth.service';
import { User } from '../../../../core/models/auth.model';

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './profile.html',
})
export class Profile implements OnInit {
  private readonly fb = inject(FormBuilder);
  readonly auth = inject(AuthService);

  readonly isSaving = signal(false);
  readonly saveError = signal<string | null>(null);
  readonly saveSuccess = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
    phone: ['', [Validators.maxLength(30)]],
    whatsappNumber: ['', [Validators.maxLength(30)]],
  });

  ngOnInit(): void {
    const user = this.auth.currentUser();
    if (user) {
      this.applyUser(user);
      return;
    }

    this.auth.fetchMe().subscribe((loaded) => {
      if (loaded) this.applyUser(loaded);
    });
  }

  save(): void {
    if (this.isSaving()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.isSaving.set(true);
    this.saveError.set(null);
    this.saveSuccess.set(null);

    this.auth.updateProfile({
      name: value.name.trim(),
      email: value.email.trim(),
      phone: value.phone.trim(),
      whatsappNumber: value.whatsappNumber.trim(),
    }).subscribe({
      next: (user) => {
        this.isSaving.set(false);
        this.saveSuccess.set('Your profile has been updated.');
        this.form.patchValue({
          phone: user.phone ?? '',
          whatsappNumber: user.whatsappNumber ?? '',
        });
        this.form.markAsPristine();
      },
      error: (error) => {
        this.isSaving.set(false);
        this.saveError.set(this.readError(error));
      },
    });
  }

  private applyUser(user: User): void {
    this.form.patchValue({
      name: user.name ?? '',
      email: user.email ?? '',
      phone: user.phone ?? '',
      whatsappNumber: user.whatsappNumber ?? '',
    });
    this.form.markAsPristine();
  }

  private readError(error: unknown): string {
    const response = error as { status?: number; error?: { message?: unknown } };
    const message = response.error?.message;
    const text = Array.isArray(message) ? message.join(' ') : message;

    if (typeof text === 'string' && text.trim()) return text;
    if (response.status === 403) {
      return 'Your account does not have permission to change these details.';
    }

    return 'Unable to save your profile. Please try again.';
  }
}
