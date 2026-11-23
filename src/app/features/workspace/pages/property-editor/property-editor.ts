import { Component, inject, input, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PropertyService } from '../../services/property';
import { ImageUploadService } from '../../services/image-upload';
import { DiscoveryService } from '../../../public-browse/services/discovery';
import { PropertyImage } from '../../../../core/models/property.model';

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

  form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    location: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(1)]],
    propertyTypeId: ['', Validators.required],
    description: ['']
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
          title: prop.title,
          location: prop.location,
          price: prop.price,
          propertyTypeId: prop.propertyTypeId || prop.propertyType?.id || '',
          description: prop.description || ''
        });
      });

      this.imageService.getImages(propertyId).subscribe((imgs) => this.images.set(imgs));
    }
  }

  onSave() {
    if (this.form.invalid) return;
    this.isSaving.set(true);

    const payload = this.form.getRawValue();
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
          this.router.navigate(['/workspace/edit', created.id]);
        },
        error: () => this.isSaving.set(false)
      });
    }
  }

  onFileSelected(event: Event) {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.[0];
    const propertyId = this.id();

    if (!file || !propertyId) return;

    this.isUploading.set(true);
    this.imageService.uploadImage(propertyId, file).subscribe({
      next: (newImg) => {
        this.images.update((list) => [...list, newImg]);
        this.isUploading.set(false);
        inputEl.value = '';
      },
      error: () => this.isUploading.set(false)
    });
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
