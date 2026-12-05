import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTestProviders } from '../../../../testing/testing-providers';
import { PublicPropertyCard } from './public-property-card';
import { PublicProperty } from '../../../../core/models/property.model';

const property: PublicProperty = {
  id: 'p1',
  property_type_id: 't1',
  title: 'Three bedroom apartment',
  description: 'A bright apartment',
  purpose: 'RENT',
  price: 45000,
  currency: 'KES',
  county: 'Nairobi',
  town: 'Kilimani',
  area: 'Kilimani',
  bedrooms: 3,
  bathrooms: 2,
  size_value: '120',
  size_unit: 'sqm',
  availability_status: 'AVAILABLE',
  published_at: '2026-01-01T00:00:00.000Z',
  created_at: '2026-01-01T00:00:00.000Z',
  propertyType: { id: 't1', name: 'Apartment', slug: 'apartment' },
};

describe('PublicPropertyCard', () => {
  let component: PublicPropertyCard;
  let fixture: ComponentFixture<PublicPropertyCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTestProviders()],
      imports: [PublicPropertyCard],
    }).compileComponents();

    fixture = TestBed.createComponent(PublicPropertyCard);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('property', property);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the property title', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Three bedroom apartment');
  });
});
