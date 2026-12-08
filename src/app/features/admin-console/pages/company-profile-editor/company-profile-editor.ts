import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CompanyProfileService } from '../../../../common/company-profile/company-profile';
import { CompanyProfile, SocialHandle } from '../../../../core/models/company-profile.model';

@Component({
  selector: 'app-company-profile-editor',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './company-profile-editor.html',
})
export class CompanyProfileEditor implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  readonly companyService = inject(CompanyProfileService);

  saving = signal(false);
  saveSuccess = signal(false);
  created = signal(false);
  errorMessage = signal<string | null>(null);

  private successTimer?: ReturnType<typeof setTimeout>;

  /** No profile loaded yet means the admin is setting the company up for the first time. */
  isCreating = computed(() => !this.companyService.profile());

  availablePlatforms = [
    { value: 'instagram', label: 'Instagram' },
    { value: 'tiktok', label: 'TikTok' },
    { value: 'youtube', label: 'YouTube' },
    { value: 'facebook', label: 'Facebook' },
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'X', label: 'X (Twitter)' },
    { value: 'whatsapp', label: 'WhatsApp' },
    { value: 'phone', label: 'Phone Call' },
    { value: 'email', label: 'Email' },
  ];

  profileForm = this.fb.group({
    companyName: ['', [Validators.required, Validators.maxLength(100)]],
    bio: ['', [Validators.required, Validators.maxLength(300)]],
    licenceNumber: ['', [Validators.required]],
    // Required by CreateCompanyProfileDto on the API.
    physicalAddress: ['', [Validators.required, Validators.maxLength(200)]],
    logoUrl: [''],
    socialHandles: this.fb.array<FormGroup>([]),
  });

  ngOnInit(): void {
    // 1. Immediately hydrate if already cached in CompanyProfileService
    const cached = this.companyService.profile();
    if (cached) {
      this.populateForm(cached);
    }

    // 2. Fetch fresh data from API (or reuse cached observable) and populate
    this.companyService.loadProfile().subscribe((profile) => {
      if (profile) {
        this.populateForm(profile);
      }
    });
  }

  ngOnDestroy(): void {
    clearTimeout(this.successTimer);
  }

  private populateForm(profile: CompanyProfile): void {
    this.profileForm.patchValue({
      companyName: profile.companyName ?? '',
      bio: profile.bio ?? '',
      licenceNumber: profile.licenceNumber ?? '',
      physicalAddress: profile.physicalAddress ?? '',
      logoUrl: profile.logoUrl ?? '',
    });

    this.socialHandlesArray.clear();
    (profile.socialHandles ?? []).forEach((item) => this.addSocialHandle(item));
    this.profileForm.markAsPristine();
  }

  get socialHandlesArray(): FormArray<FormGroup> {
    return this.profileForm.get('socialHandles') as FormArray<FormGroup>;
  }

  addSocialHandle(existing?: SocialHandle): void {
    const normalizedPlatform = existing?.platform
      ? this.normalizePlatform(existing.platform)
      : 'instagram';

    const group = this.fb.group({
      platform: [normalizedPlatform, Validators.required],
      handle: [existing?.handle ?? '', Validators.required],
      url: [existing?.url ?? '', Validators.required],
    });
    this.socialHandlesArray.push(group);
  }

  private normalizePlatform(platform: string): string {
    const match = this.availablePlatforms.find(
      (p) => p.value.toLowerCase() === platform.trim().toLowerCase()
    );
    return match ? match.value : platform;
  }

  removeSocialHandle(index: number): void {
    this.socialHandlesArray.removeAt(index);
    this.profileForm.markAsDirty();
  }

  /** Surfaces the backend's own message so a validation/auth failure is actionable. */
  private describeSaveError(err: unknown, existing: CompanyProfile | null): string {
    const fallback = existing
      ? 'Could not save changes.'
      : 'Could not create the company profile.';

    if (!(err instanceof HttpErrorResponse)) {
      return `${fallback} Please check your connection and try again.`;
    }

    if (err.status === 0) {
      return `${fallback} The server could not be reached — check your connection and try again.`;
    }

    const body = err.error as { message?: unknown } | string | null;
    let backendMessage = '';

    if (typeof body === 'string') {
      backendMessage = body;
    } else if (body) {
      const message = body.message;
      if (Array.isArray(message)) {
        backendMessage = message.join(', ');
      } else if (typeof message === 'string') {
        backendMessage = message;
      }
    }

    return backendMessage
      ? `${fallback} (HTTP ${err.status}) ${backendMessage}`
      : `${fallback} (HTTP ${err.status}) Please try again.`;
  }

  onSave(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.saveSuccess.set(false);
    this.errorMessage.set(null);

    const raw = this.profileForm.getRawValue();
    const existing = this.companyService.profile();
    // The API owns the profile id (it is always 1) and rejects unknown fields,
    // so never send `id` back — the PATCH/POST route identifies the record.
    const payload: Partial<CompanyProfile> = {
      companyName: raw.companyName!,
      bio: raw.bio!,
      licenceNumber: raw.licenceNumber!,
      physicalAddress: raw.physicalAddress?.trim() ? raw.physicalAddress.trim() : null,
      logoUrl: raw.logoUrl?.trim() ? raw.logoUrl.trim() : null,
      socialHandles: (raw.socialHandles as SocialHandle[]) ?? [],
    };

    const request = existing
      ? this.companyService.updateProfile(payload)
      : this.companyService.createProfile(payload);

    request.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.created.set(!existing);
        this.saveSuccess.set(true);
        if (saved) {
          this.populateForm(saved);
        }
        clearTimeout(this.successTimer);
        this.successTimer = setTimeout(() => this.saveSuccess.set(false), 4000);
      },
      error: (err) => {
        console.error('Failed to save profile', err);
        this.saving.set(false);
        this.errorMessage.set(this.describeSaveError(err, existing));
      },
    });
  }
}
