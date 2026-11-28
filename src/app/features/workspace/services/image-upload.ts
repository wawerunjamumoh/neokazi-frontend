import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { of, switchMap } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import { PropertyImage, UploadUrlResponse, ImageConfirmResponse } from '../../../core/models/property.model';

@Injectable({ providedIn: 'root' })
export class ImageUploadService {
    private http = inject(HttpClient);
    private readonly apiUrl = `${environment.apiUrl}/properties`;

    getImages(propertyId: string) {
        return this.http.get<PropertyImage[] | { data: PropertyImage[] }>(`${this.apiUrl}/${propertyId}/images/`).pipe(
            switchMap((response) => {
                const rawImages = Array.isArray(response) ? response : response.data ?? [];
                const images = rawImages
                    .map((image) => this.normalizeImage(image))
                    .sort((a, b) => a.order - b.order);
                return of(images);
            })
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
        return this.http.patch(`${this.apiUrl}/${propertyId}/images/order`, {
            imageIds: orderedImageIds
        });
    }

    deleteImage(propertyId: string, imageId: string) {
        return this.http.delete(`${this.apiUrl}/${propertyId}/images/${imageId}`);
    }
}
