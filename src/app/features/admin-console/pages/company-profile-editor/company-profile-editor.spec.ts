import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CompanyProfileEditor } from './company-profile-editor';

describe('CompanyProfileEditor', () => {
  let component: CompanyProfileEditor;
  let fixture: ComponentFixture<CompanyProfileEditor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanyProfileEditor],
    }).compileComponents();

    fixture = TestBed.createComponent(CompanyProfileEditor);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
