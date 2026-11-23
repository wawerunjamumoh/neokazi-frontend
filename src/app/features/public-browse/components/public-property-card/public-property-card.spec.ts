import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PublicPropertyCard } from './public-property-card';

describe('PublicPropertyCard', () => {
  let component: PublicPropertyCard;
  let fixture: ComponentFixture<PublicPropertyCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PublicPropertyCard],
    }).compileComponents();

    fixture = TestBed.createComponent(PublicPropertyCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
