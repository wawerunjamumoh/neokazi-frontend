import { Component, input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PublicProperty } from '../../../../core/models/property.model';

@Component({
  selector: 'app-public-property-card',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './public-property-card.html',
  styleUrl: './public-property-card.css'
})
export class PublicPropertyCard {
  property = input.required<PublicProperty>();
}
