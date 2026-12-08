import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../../environments/environment';
import { PropertyService } from './property';

describe('PropertyService', () => {
  let service: PropertyService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(PropertyService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('accepts both bare and wrapped list payloads', () => {
    service.loadAll();
    httpMock
      .expectOne(`${environment.apiUrl}/properties`)
      .flush({ data: [{ id: 'wrapped', title: 'Wrapped', price: 1 }] });
    expect(service.properties().map((property) => property.id)).toEqual(['wrapped']);

    service.loadAll();
    httpMock
      .expectOne(`${environment.apiUrl}/properties`)
      .flush([{ id: 'bare', title: 'Bare', price: 2 }]);
    expect(service.properties().map((property) => property.id)).toEqual(['bare']);
  });

  it('surfaces load failures instead of leaving the page blank', () => {
    service.loadAll();
    httpMock
      .expectOne(`${environment.apiUrl}/properties`)
      .flush({ message: 'boom' }, { status: 500, statusText: 'Server Error' });

    expect(service.isLoading()).toBe(false);
    expect(service.loadError()).toBeTruthy();
  });
});
