import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTestProviders } from '../../../../testing/testing-providers';
import { HelpFaq } from './help-faq';

describe('HelpFaq', () => {
  let component: HelpFaq;
  let fixture: ComponentFixture<HelpFaq>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTestProviders()],
      imports: [HelpFaq],
    }).compileComponents();

    fixture = TestBed.createComponent(HelpFaq);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
