import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTestProviders } from '../../../../testing/testing-providers';
import { PropertyEditor } from './property-editor';

describe('PropertyEditor', () => {
  let component: PropertyEditor;
  let fixture: ComponentFixture<PropertyEditor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTestProviders()],
      imports: [PropertyEditor],
    }).compileComponents();

    fixture = TestBed.createComponent(PropertyEditor);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
