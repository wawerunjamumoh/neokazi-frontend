import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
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
export class CompanyProfileEditor implements OnInit {
  private fb = inject(FormBuilder);
  readonly companyService = inject(CompanyProfileService);

  saving = signal(false);
  saveSuccess = signal(false);
  errorMessage = signal<string | null>(null);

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

  private populateForm(profile: CompanyProfile): void {
    this.profileForm.patchValue({
      companyName: profile.companyName ?? '',
      bio: profile.bio ?? '',
      licenceNumber: profile.licenceNumber ?? '',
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

  onSave(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.saveSuccess.set(false);
    this.errorMessage.set(null);

    const raw = this.profileForm.getRawValue();
    const payload: Partial<CompanyProfile> = {
      id: this.companyService.profile()?.id,
      companyName: raw.companyName!,
      bio: raw.bio!,
      licenceNumber: raw.licenceNumber!,
      logoUrl: raw.logoUrl?.trim() ? raw.logoUrl.trim() : null,
      socialHandles: (raw.socialHandles as SocialHandle[]) ?? [],
    };

    this.companyService.updateProfile(payload).subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.saveSuccess.set(true);
        this.populateForm(saved);
        setTimeout(() => this.saveSuccess.set(false), 4000);
      },
      error: (err) => {
        console.error('Failed to update profile', err);
        this.saving.set(false);
        this.errorMessage.set('Could not save changes. Please check your connection and try again.');
      },
    });
  }
}
