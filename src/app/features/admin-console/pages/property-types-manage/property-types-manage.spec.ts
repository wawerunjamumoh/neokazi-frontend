import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PropertyTypesManage } from './property-types-manage';

describe('PropertyTypesManage', () => {
  let component: PropertyTypesManage;
  let fixture: ComponentFixture<PropertyTypesManage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PropertyTypesManage],
    }).compileComponents();

    fixture = TestBed.createComponent(PropertyTypesManage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
