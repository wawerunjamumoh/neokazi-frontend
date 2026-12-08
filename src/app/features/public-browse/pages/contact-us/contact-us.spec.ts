import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { provideTestProviders } from '../../../../testing/testing-providers';
import { environment } from '../../../../../environments/environment';
import { ContactUs } from './contact-us';

describe('ContactUs', () => {
  let component: ContactUs;
  let fixture: ComponentFixture<ContactUs>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTestProviders()],
      imports: [ContactUs],
    }).compileComponents();

    fixture = TestBed.createComponent(ContactUs);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();

    httpMock.expectOne(`${environment.apiUrl}/company/profile`).flush({
      id: 1,
      companyName: 'Neo Kazi Services',
      bio: 'Your real estate partner.',
      socialHandles: [
        { platform: 'whatsapp', handle: '0715546179', url: '0715546179' },
      ],
    });

    await fixture.whenStable();
  });

  afterEach(() => httpMock.verify());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('hands the enquiry to the company WhatsApp line with the message filled in', () => {
    const openSpy = vi.spyOn(window, 'open').mockReturnValue({} as Window);

    component.contactForm.setValue({
      fullName: 'Jane Doe',
      email: 'jane@example.com',
      phone: '0712345678',
      subject: 'Book a Viewing',
      message: 'I would like to view this property this week.',
    });
    component.onSubmit();

    expect(openSpy).toHaveBeenCalledTimes(1);
    const url = String(openSpy.mock.calls[0][0]);
    expect(url.startsWith('https://wa.me/254715546179?text=')).toBe(true);

    const message = decodeURIComponent(url);
    expect(message).toContain('[Book a Viewing]');
    expect(message).toContain('Jane Doe');
    expect(component.submitted()).toBe(true);
    expect(component.errorMessage()).toBeNull();

    openSpy.mockRestore();
  });

  it('does not open a channel while the form is invalid', () => {
    const openSpy = vi.spyOn(window, 'open');

    component.contactForm.setValue({
      fullName: 'Jane Doe',
      email: 'jane@example.com',
      phone: '0712345678',
      subject: 'General Inquiry',
      message: '',
    });
    component.onSubmit();

    expect(openSpy).not.toHaveBeenCalled();
    expect(component.submitted()).toBe(false);

    openSpy.mockRestore();
  });
});
