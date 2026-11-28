import { Component, inject, input, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PropertyService } from '../../services/property';
import { ImageUploadService } from '../../services/image-upload';
import { DiscoveryService } from '../../../public-browse/services/discovery';
import { PropertyCreateResponse, PropertyImage } from '../../../../core/models/property.model';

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
  isUploading = signal(false);
  uploadError = signal<string | null>(null);
  uploadSuccess = signal<string | null>(null);
  selectedFiles = signal<File[]>([]);
  selectedPreviews = signal<{ id: string; url: string; name: string }[]>([]);

  form = this.fb.nonNullable.group({
    property_type_id: ['', Validators.required],
    title: ['', [Validators.required, Validators.maxLength(180)]],
    description: ['', Validators.required],
    purpose: ['RENT' as 'RENT' | 'SALE', Validators.required],
    price: [0, [Validators.required, Validators.min(1)]],
    currency: ['KES' as 'KES', Validators.required],
    county: ['', Validators.required],
    town: ['', Validators.required],
    area: [''],
    address: [''],
    bedrooms: [null as number | null],
    bathrooms: [null as number | null],
    size_value: [''],
    size_unit: ['sqm'],
    availability_status: ['AVAILABLE' as 'AVAILABLE' | 'UNAVAILABLE', Validators.required],
    publication_status: ['DRAFT' as 'DRAFT' | 'PUBLISHED' | 'ARCHIVED', Validators.required]
  });

  ngOnInit() {
    // Ensure property types dropdown is loaded
    if (this.discovery.propertyTypes().length === 0) {
      this.discovery.loadDiscoveryData();
    }

    const propertyId = this.id();
    if (propertyId) {
      this.propertyService.getById(propertyId).subscribe((prop) => {
        this.form.patchValue({
          property_type_id: prop.propertyTypeId || prop.propertyType?.id || '',
          title: prop.title,
          description: prop.description || '',
          price: prop.price
        });
      });

      this.imageService.getImages(propertyId).subscribe((imgs) => this.images.set(imgs));
    }
  }

  onSave() {
    if (this.form.invalid) return;
    this.isSaving.set(true);

    const formValue = this.form.getRawValue();
    const payload = {
      ...formValue,
      area: formValue.area.trim() || null,
      address: formValue.address.trim() || null,
      bedrooms: formValue.bedrooms === null ? null : Number(formValue.bedrooms),
      bathrooms: formValue.bathrooms === null ? null : Number(formValue.bathrooms),
      size_value: formValue.size_value.trim() || null,
      size_unit: formValue.size_unit.trim() || null,
      publication_status: 'DRAFT' as const
    };
    const propertyId = this.id();

    if (propertyId) {
      this.propertyService.update(propertyId, payload).subscribe({
        next: () => this.isSaving.set(false),
        error: () => this.isSaving.set(false)
      });
    } else {
      // Create property first, then redirect to its edit route so photos can be uploaded
      this.propertyService.create(payload).subscribe({
        next: (created) => {
          this.isSaving.set(false);
          const createdId = this.createdPropertyId(created);
          if (!createdId) {
            console.error('Property was created, but the response did not include an id.', created);
            return;
          }
          this.router.navigate(['/workspace/edit', createdId], { replaceUrl: true });
        },
        error: () => this.isSaving.set(false)
      });
    }
  }

  private createdPropertyId(created: PropertyCreateResponse): string | null {
    return created.id ?? created.data?.id ?? created.property?.id ?? null;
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
      id: crypto.randomUUID(),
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
    const id = typeof image['id'] === 'string' ? image['id'] : crypto.randomUUID();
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
    const current = [...this.images()];
    const targetIndex = index + direction;

    if (!propertyId || targetIndex < 0 || targetIndex >= current.length) return;

    // Swap positions
    [current[index], current[targetIndex]] = [current[targetIndex], current[index]];
    this.images.set(current);

    const orderedIds = current.map((img) => img.id);
    this.imageService.reorderImages(propertyId, orderedIds).subscribe();
  }

  onDeleteImage(imageId: string) {
    const propertyId = this.id();
    if (!propertyId) return;

    this.imageService.deleteImage(propertyId, imageId).subscribe(() => {
      this.images.update((list) => list.filter((img) => img.id !== imageId));
    });
  }
}
