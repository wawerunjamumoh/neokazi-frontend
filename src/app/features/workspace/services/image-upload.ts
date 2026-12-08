import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map, switchMap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { asArray } from '../../../core/api-shape';
import { PropertyImage, UploadUrlResponse, ImageConfirmResponse } from '../../../core/models/property.model';

@Injectable({ providedIn: 'root' })
export class ImageUploadService {
    private http = inject(HttpClient);
    private readonly apiUrl = `${environment.apiUrl}/properties`;

    getImages(propertyId: string) {
        return this.http.get<unknown>(`${this.apiUrl}/${propertyId}/images`).pipe(
            map((response) =>
                asArray<PropertyImage>(response, 'data')
                    .map((image) => this.normalizeImage(image))
                    .sort((a, b) => a.order - b.order)
            )
        );
    }

    // Executes the 3-step presigned URL flow in one clean RxJS pipeline
    uploadImage(propertyId: string, file: File) {
        // 1. Request presigned URL from your backend
        return this.http
            .post<UploadUrlResponse>(`${this.apiUrl}/${propertyId}/images/upload-url`, {
                mimeType: file.type as 'image/jpeg' | 'image/png' | 'image/webp'
            })
            .pipe(
                // 2. Upload raw file directly to cloud storage bucket
                switchMap((response) => {
                    const uploadUrl = response.uploadUrl ?? response.upload_url ?? response.presignedUrl;
                    const fileKey = response.fileKey ?? response.imageId ?? response.image_id ?? response.id;
                    if (!uploadUrl || !fileKey) {
                        throw new Error('Upload URL response did not include uploadUrl and fileKey.');
                    }

                    return this.http
                        .put(uploadUrl, file, {
                            headers: new HttpHeaders({ 'Content-Type': file.type })
                        })
                        .pipe(
                            // 3. Confirm upload with your backend
                            switchMap(() =>
                                this.http.post<ImageConfirmResponse>(`${this.apiUrl}/${propertyId}/images/confirm`, {
                                    fileKey
                                })
                            )
                        );
                })
            );
    }

    private normalizeImage(image: PropertyImage): PropertyImage {
        const url = typeof image.url === 'string'
            ? image.url
            : typeof image.image_url === 'string'
                ? image.image_url
                : '';

        return {
            ...image,
            url,
            order: typeof image.display_order === 'number'
                ? image.display_order
                : typeof image.order === 'number'
                    ? image.order
                    : 0
        };
    }

    reorderImages(propertyId: string, orderedImageIds: string[]) {
        // UpdateImageOrderDto requires `orderedIds`; `imageIds` is rejected with a 400.
        return this.http.patch(`${this.apiUrl}/${propertyId}/images/order`, {
            orderedIds: orderedImageIds
        });
    }

    deleteImage(propertyId: string, imageId: string) {
        return this.http.delete(`${this.apiUrl}/${propertyId}/images/${imageId}`);
    }
}
