import { Component, inject, input, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PropertyService } from '../../services/property';
import { ImageUploadService } from '../../services/image-upload';
import { DiscoveryService } from '../../../public-browse/services/discovery';
import { PropertyImage } from '../../../../core/models/property.model';

type Purpose = 'RENT' | 'SALE';

@Component({
  selector: 'app-property-editor',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './property-editor.html',
  styleUrl: './property-editor.css'
})
export class PropertyEditor implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private propertyService = inject(PropertyService);
  private imageService = inject(ImageUploadService);
  discovery = inject(DiscoveryService);

  // Optional route param: undefined on '/workspace/new', populated on '/workspace/edit/:id'
  id = input<string>();

  images = signal<PropertyImage[]>([]);
  isSaving = signal(false);
  saveError = signal<string | null>(null);
  saveSuccess = signal<string | null>(null);
  isUploading = signal(false);
  uploadError = signal<string | null>(null);
  uploadSuccess = signal<string | null>(null);
  selectedFiles = signal<File[]>([]);
  selectedPreviews = signal<{ id: string; url: string; name: string }[]>([]);

  form = this.fb.nonNullable.group({
    property_type_id: ['', Validators.required],
    title: ['', [Validators.required, Validators.maxLength(180)]],
    description: ['', Validators.required],
    purpose: ['RENT' as Purpose, Validators.required],
    price: [0, [Validators.required, Validators.min(1)]],
    currency: ['KES' as const, Validators.required],
    county: ['', Validators.required],
    town: ['', Validators.required],
    area: [''],
    address: [''],
    bedrooms: [null as number | null],
    bathrooms: [null as number | null],
    size_value: [''],
    size_unit: ['sqm'],
    // CreatePropertyDto accepts AVAILABLE | RENTED | SOLD, not UNAVAILABLE.
    availability_status: ['AVAILABLE' as 'AVAILABLE' | 'RENTED' | 'SOLD', Validators.required],
    publication_status: ['DRAFT' as 'DRAFT' | 'PUBLISHED' | 'ARCHIVED', Validators.required],
    // is_active: [true]
  });

  ngOnInit() {
    // Ensure property types dropdown is loaded
    if (this.discovery.propertyTypes().length === 0) {
      this.discovery.loadDiscoveryData();
    }

    const propertyId = this.id();
    if (propertyId) {
      // A freshly created property lands here; tell the user creation succeeded and photos are next.
      if (typeof window !== 'undefined' && window.history.state?.created) {
        this.saveSuccess.set('Property created. Add its photos below to complete the listing.');
      }

      this.propertyService.getById(propertyId).subscribe((prop) => {
        const locationParts = this.locationParts(prop.location);

        this.form.patchValue({
          property_type_id: prop.property_type_id || prop.propertyTypeId || prop.propertyType?.id || '',
          title: prop.title ?? '',
          description: prop.description ?? '',
          purpose: prop.purpose ?? 'RENT',
          price: prop.price ?? 0,
          currency: 'KES',
          county: prop.county ?? locationParts.county,
          town: prop.town ?? locationParts.town,
          area: prop.area ?? '',
          address: prop.address ?? '',
          bedrooms: prop.bedrooms ?? null,
          bathrooms: prop.bathrooms ?? null,
          size_value: prop.size_value == null ? '' : String(prop.size_value),
          size_unit: prop.size_unit ?? 'sqm',
          availability_status: prop.availability_status ?? 'AVAILABLE',
          publication_status: prop.publication_status ?? 'DRAFT',
          // is_active: prop.is_active ?? true
        });
      });

      this.imageService.getImages(propertyId).subscribe((imgs) => this.images.set(imgs));
    }
  }

  onSave() {
    if (this.form.invalid || this.isSaving()) return;
    this.isSaving.set(true);
    this.saveError.set(null);
    this.saveSuccess.set(null);

    const formValue = this.form.getRawValue();
    const payload = {
      ...formValue,
      area: formValue.area.trim() || null,
      address: formValue.address.trim() || null,
      bedrooms: formValue.bedrooms === null ? null : Number(formValue.bedrooms),
      bathrooms: formValue.bathrooms === null ? null : Number(formValue.bathrooms),
      size_value: formValue.size_value.trim() || null,
      size_unit: formValue.size_unit.trim() || null
    };
    const propertyId = this.id();

    if (propertyId) {
      this.propertyService.update(propertyId, payload).subscribe({
        next: () => {
          this.isSaving.set(false);
          this.saveSuccess.set('Property details saved.');
        },
        error: (error) => {
          this.isSaving.set(false);
          this.saveError.set(this.serverMessage(error, 'Could not save the property. Please try again.'));
        }
      });
    } else {
      // Create property first, then redirect to its edit route so photos can be uploaded
      this.propertyService.create(payload).subscribe({
        next: (response) => {
          const createdId = this.createdPropertyId(response.body)
            ?? this.idFromLocationHeader(response.headers.get('Location'));
          if (createdId) {
            this.goToPhotoStep(createdId);
            return;
          }
          // No id in the 201 response: look the new property up in the list instead.
          this.propertyService.findIdByTitle(formValue.title, formValue.price).subscribe({
            next: (fallbackId) => {
              if (fallbackId) {
                this.goToPhotoStep(fallbackId);
                return;
              }
              this.isSaving.set(false);
              this.saveError.set(
                'The property was created, but its ID was missing from the response, so photos cannot be uploaded yet. Refresh the workspace to find it.'
              );
            },
            error: () => {
              this.isSaving.set(false);
              this.saveError.set(
                'The property was created, but its ID could not be confirmed, so photos cannot be uploaded yet. Refresh the workspace to find it.'
              );
            }
          });
        },
        error: (error) => {
          this.isSaving.set(false);
          this.saveError.set(this.serverMessage(error, 'Could not create the property. Please try again.'));
        }
      });
    }
  }

  private serverMessage(error: unknown, fallback: string): string {
    const body = (error as { error?: { message?: unknown; error?: unknown } })?.error;
    const message = body?.message ?? body?.error ?? (error as { message?: unknown })?.message;
    if (Array.isArray(message)) {
      const joined = message.filter((part) => typeof part === 'string').join(' ');
      if (joined) return joined;
    }
    return typeof message === 'string' && message.trim() ? message : fallback;
  }

  /** Fills county/town from the list's "area, town, county" location string when the detail response omits them. */
  private locationParts(location?: string): { town: string; county: string } {
    const parts = (location ?? '').split(',').map((part) => part.trim()).filter(Boolean);
    return {
      town: parts.length >= 2 ? parts[parts.length - 2] : '',
      county: parts.length >= 2 ? parts[parts.length - 1] : ''
    };
  }

  private goToPhotoStep(propertyId: string) {
    this.isSaving.set(false);
    this.router.navigate(['/workspace/edit', propertyId], { replaceUrl: true, state: { created: true } });
  }

  private createdPropertyId(created: unknown): string | null {
    const body = (created ?? {}) as Record<string, unknown>;
    const data = (body['data'] ?? {}) as Record<string, unknown>;
    const property = (body['property'] ?? data['property'] ?? {}) as Record<string, unknown>;
    const candidates = [
      body['id'],
      body['property_id'],
      body['propertyId'],
      data['id'],
      data['property_id'],
      data['propertyId'],
      property['id'],
      property['property_id'],
      property['propertyId']
    ];
    return candidates.find((candidate): candidate is string => typeof candidate === 'string' && candidate.length > 0) ?? null;
  }

  private idFromLocationHeader(location: string | null): string | null {
    if (!location) return null;
    const segments = location.split('?')[0].split('/').filter(Boolean);
    return segments.at(-1) ?? null;
  }

  onFileSelected(event: Event) {
    const inputEl = event.target as HTMLInputElement;
    const files = Array.from(inputEl.files ?? []);

    this.uploadError.set(null);
    this.uploadSuccess.set(null);
    if (!files.length) return;

    this.selectedPreviews().forEach((preview) => URL.revokeObjectURL(preview.url));
    this.selectedFiles.set(files);
    this.selectedPreviews.set(files.map((file) => ({
      id: this.newId(),
      url: URL.createObjectURL(file),
      name: file.name
    })));
  }

  uploadSelectedPhotos() {
    const propertyId = this.id();
    const files = this.selectedFiles();

    if (!propertyId || !files.length || this.isUploading()) return;

    this.uploadError.set(null);
    this.uploadSuccess.set(null);
    this.isUploading.set(true);

    let remaining = files.length;
    for (const file of files) {
      this.imageService.uploadImage(propertyId, file).subscribe({
        next: (newImg) => {
          this.images.update((list) => this.normalizeImage(newImg, file, list));
          const confirmed = newImg as unknown as Record<string, unknown>;
          const serverMessage = confirmed['message']
            ?? (confirmed['data'] as Record<string, unknown> | undefined)?.['message'];
          if (typeof serverMessage === 'string' && serverMessage.trim()) {
            this.uploadSuccess.set(serverMessage);
          }
          remaining -= 1;
          if (remaining === 0) {
            if (!this.uploadSuccess()) {
              this.uploadSuccess.set(`${files.length} photo${files.length === 1 ? '' : 's'} uploaded successfully.`);
            }
            this.finishPhotoUpload(propertyId);
          }
        },
        error: (error) => {
          remaining -= 1;
          const serverMessage = error.error?.message ?? error.error?.error ?? error.message;
          this.uploadError.set(Array.isArray(serverMessage) ? serverMessage.join(' ') : (serverMessage || `Could not upload ${file.name}.`));
          if (remaining === 0) this.finishPhotoUpload(propertyId, false);
        }
      });
    }
  }

  private finishPhotoUpload(propertyId: string, refresh = true) {
    this.isUploading.set(false);

    this.selectedPreviews.update((previews) => {
      previews.forEach((preview) => URL.revokeObjectURL(preview.url));
      return [];
    });
    this.selectedFiles.set([]);

    if (refresh) {
      this.imageService.getImages(propertyId).subscribe({
        next: (images) => this.images.set(images),
        error: () => undefined
      });
    }
  }

  private normalizeImage(response: unknown, file: File, existing: PropertyImage[]): PropertyImage[] {
    const value = response as Record<string, unknown>;
    const image = (value['image'] ?? value['data'] ?? value) as Record<string, unknown>;
    const id = typeof image['id'] === 'string' ? image['id'] : this.newId();
    const url = typeof image['url'] === 'string'
      ? image['url']
      : typeof image['image_url'] === 'string'
        ? image['image_url']
        : URL.createObjectURL(file);
    const normalized: PropertyImage = {
      id,
      url,
      order: existing.length
    };
    return [...existing, normalized];
  }
  moveImage(index: number, direction: -1 | 1) {
    const propertyId = this.id();
    const previous = this.images();
    const current = [...previous];
    const targetIndex = index + direction;

    if (!propertyId || targetIndex < 0 || targetIndex >= current.length) return;

    // Swap positions optimistically, then roll back if the API rejects it.
    [current[index], current[targetIndex]] = [current[targetIndex], current[index]];
    this.images.set(current);
    this.uploadError.set(null);

    const orderedIds = current.map((img) => img.id);
    this.imageService.reorderImages(propertyId, orderedIds).subscribe({
      error: () => {
        this.images.set(previous);
        this.uploadError.set('Could not save the new photo order. Please try again.');
      }
    });
  }

  onDeleteImage(imageId: string) {
    const propertyId = this.id();
    if (!propertyId) return;

    this.uploadError.set(null);
    this.imageService.deleteImage(propertyId, imageId).subscribe({
      next: () => {
        this.images.update((list) => list.filter((img) => img.id !== imageId));
      },
      error: () => this.uploadError.set('Could not delete that photo. Please try again.')
    });
  }

  /** crypto.randomUUID() needs a secure context (HTTPS or localhost). */
  private newId(): string {
    const uuid = globalThis.crypto?.randomUUID?.();
    return uuid ?? `tmp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}
