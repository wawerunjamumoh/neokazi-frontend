import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { switchMap } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import { PropertyImage, UploadUrlResponse } from '../../../core/models/property.model';

@Injectable({ providedIn: 'root' })
export class ImageUploadService {
    private http = inject(HttpClient);
    private readonly apiUrl = `${environment.apiUrl}/properties`;

    getImages(propertyId: string) {
        return this.http.get<PropertyImage[]>(`${this.apiUrl}/${propertyId}/images/`);
    }

    // Executes the 3-step presigned URL flow in one clean RxJS pipeline
    uploadImage(propertyId: string, file: File) {
        // 1. Request presigned URL from your backend
        return this.http
            .post<UploadUrlResponse>(`${this.apiUrl}/${propertyId}/images/upload-url`, {
                fileName: file.name,
                contentType: file.type
            })
            .pipe(
                // 2. Upload raw file directly to cloud storage bucket
                switchMap(({ uploadUrl, imageId }) =>
                    this.http
                        .put(uploadUrl, file, {
                            headers: new HttpHeaders({ 'Content-Type': file.type })
                        })
                        .pipe(
                            // 3. Confirm upload with your backend
                            switchMap(() =>
                                this.http.post<PropertyImage>(`${this.apiUrl}/${propertyId}/images/confirm`, {
                                    imageId
                                })
                            )
                        )
                )
            );
    }

    reorderImages(propertyId: string, orderedImageIds: string[]) {
        return this.http.patch(`${this.apiUrl}/${propertyId}/images/order`, {
            imageIds: orderedImageIds
        });
    }

    deleteImage(propertyId: string, imageId: string) {
        return this.http.delete(`${this.apiUrl}/${propertyId}/images/${imageId}`);
    }
}
