import { Component, inject, OnInit } from '@angular/core';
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

  ngOnInit() {
    this.propertyService.loadAll();
  }

  onArchive(id: string) {
    if (confirm('Archive this property listing?')) {
      this.propertyService.archive(id).subscribe();
    }
  }

  onActivate(id: string) {
    if (confirm('Activate this property listing?')) {
      this.propertyService.activate(id).subscribe();
    }
  }
}
