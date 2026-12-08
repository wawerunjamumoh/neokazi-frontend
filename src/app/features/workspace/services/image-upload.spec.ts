import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../../environments/environment';
import { ImageUploadService } from './image-upload';

describe('ImageUploadService', () => {
  let service: ImageUploadService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ImageUploadService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('sends orderedIds when reordering images', () => {
    service.reorderImages('property-1', ['b', 'a']).subscribe();

    const req = httpMock.expectOne(
      `${environment.apiUrl}/properties/property-1/images/order`
    );
    expect(req.request.method).toBe('PATCH');
    // UpdateImageOrderDto rejects any other key with a 400.
    expect(req.request.body).toEqual({ orderedIds: ['b', 'a'] });
    req.flush({});
  });

  it('accepts a bare array of images and sorts them by display order', () => {
    let ids: string[] = [];

    service.getImages('property-1').subscribe((images) => {
      ids = images.map((image) => image.id);
    });

    httpMock.expectOne(`${environment.apiUrl}/properties/property-1/images`).flush([
      { id: 'first', url: 'a.jpg', order: 2 },
      { id: 'second', url: 'b.jpg', order: 1 },
    ]);

    expect(ids).toEqual(['second', 'first']);
  });
});
