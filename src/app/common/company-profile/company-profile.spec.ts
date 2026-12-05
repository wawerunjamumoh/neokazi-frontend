import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CompanyProfileService } from './company-profile';
import { environment } from '../../../environments/environment';

describe('CompanyProfileService', () => {
  let service: CompanyProfileService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CompanyProfileService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should expose the loaded profile', () => {
    service.loadProfile().subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/company/profile`);
    req.flush({ companyName: 'Neo Kazi', socialHandles: [] });

    expect(service.profile()?.companyName).toBe('Neo Kazi');
    expect(service.isLoading()).toBe(false);
  });

  it('should split contact handles from social links', () => {
    service.loadProfile().subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/company/profile`);
    req.flush({
      companyName: 'Neo Kazi',
      socialHandles: [
        { platform: 'phone', url: 'tel:+254700000000' },
        { platform: 'Instagram', url: 'https://instagram.com/neo' },
      ],
    });

    expect(service.directContacts().length).toBe(1);
    expect(service.socialLinks().length).toBe(1);
  });
});
