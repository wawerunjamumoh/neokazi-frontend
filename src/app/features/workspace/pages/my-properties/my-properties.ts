import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PropertyService } from '../../services/property';

@Component({
  selector: 'app-my-properties',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './my-properties.html',
  styleUrl: './my-properties.css'
})
export class MyProperties implements OnInit {
  propertyService = inject(PropertyService);
  readonly actionError = signal<string | null>(null);

  ngOnInit() {
    this.propertyService.loadAll();
  }

  onArchive(id: string) {
    if (!confirm('Archive this property listing?')) return;

    this.actionError.set(null);
    this.propertyService.archive(id).subscribe({
      error: () => this.actionError.set('Could not archive that property. Please try again.')
    });
  }

  onActivate(id: string) {
    if (!confirm('Activate this property listing?')) return;

    this.actionError.set(null);
    this.propertyService.activate(id).subscribe({
      error: () => this.actionError.set('Could not activate that property. Please try again.')
    });
  }
}
