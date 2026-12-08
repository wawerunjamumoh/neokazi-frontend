import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminPropertyType } from '../../../../core/models/admin.model';
import { AdminService } from '../../services/admin';

@Component({
  selector: 'app-property-types-manage',
  imports: [ReactiveFormsModule],
  templateUrl: './property-types-manage.html',
  styleUrl: './property-types-manage.css'
})
export class PropertyTypesManage implements OnInit {
  private readonly fb = inject(FormBuilder);
  readonly admin = inject(AdminService);

  readonly isSaving = signal(false);
  readonly actionId = signal<string | null>(null);
  readonly editingType = signal<AdminPropertyType | null>(null);
  readonly successMessage = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly searchQuery = signal('');

  readonly filteredTypes = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    if (!query) return this.admin.propertyTypes();
    return this.admin.propertyTypes().filter((type) =>
      (type.name ?? '').toLowerCase().includes(query)
      || type.slug?.toLowerCase().includes(query)
    );
  });

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    slug: ['', [Validators.required, Validators.maxLength(120), Validators.pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)]],
    is_active: [true]
  });

  ngOnInit(): void {
    this.admin.loadPropertyTypes().subscribe({
      error: (error) =>
        this.errorMessage.set(this.readError(error, 'Unable to load property types.')),
    });
  }

  generateSlug(): void {
    if (this.editingType()) return;
    const name = this.form.controls.name.value.trim();
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    this.form.controls.slug.setValue(slug);
  }

  onNameInput(): void {
    this.generateSlug();
  }

  startCreate(): void {
    this.editingType.set(null);
    this.successMessage.set(null);
    this.errorMessage.set(null);
    this.form.reset({ name: '', slug: '', is_active: true });
  }

  startEdit(type: AdminPropertyType): void {
    this.editingType.set(type);
    this.successMessage.set(null);
    this.errorMessage.set(null);
    this.form.reset({
      name: type.name,
      slug: type.slug ?? '',
      is_active: type.is_active ?? type.isActive ?? true
    });
  }

  cancelEdit(): void {
    this.startCreate();
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.successMessage.set(null);
    this.errorMessage.set(null);
    const payload = this.form.getRawValue();
    const editing = this.editingType();

    const operation = editing
      ? this.admin.updatePropertyType(editing.id, payload)
      : this.admin.createPropertyType(payload);

    operation.subscribe({
      next: () => {
        this.isSaving.set(false);
        this.successMessage.set(editing
          ? 'Property type updated successfully.'
          : 'Property type created successfully.');
        this.startCreate();
      },
      error: (error) => {
        this.isSaving.set(false);
        this.errorMessage.set(this.readError(error, 'Unable to save the property type.'));
      }
    });
  }

  deactivate(type: AdminPropertyType): void {
    this.actionId.set(type.id);
    this.successMessage.set(null);
    this.errorMessage.set(null);

    this.admin.deactivatePropertyType(type.id).subscribe({
      next: () => {
        this.actionId.set(null);
        this.successMessage.set(`${type.name} has been deactivated.`);
      },
      error: (error) => {
        this.actionId.set(null);
        this.errorMessage.set(this.readError(error, 'Unable to deactivate this property type.'));
      }
    });
  }

  isActive(type: AdminPropertyType): boolean {
    return type.is_active ?? type.isActive ?? true;
  }

  private readError(error: unknown, fallback: string): string {
    const response = error as { error?: { message?: unknown } };
    const message = response.error?.message;
    return Array.isArray(message)
      ? message.join(' ')
      : (typeof message === 'string' ? message : fallback);
  }
}
