import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ContactInquiryPayload {
    fullName: string;
    email: string;
    phone: string;
    subject: 'General Inquiry' | 'Book a Viewing' | 'List a Property' | 'Property Management' | string;
    message: string;
}

@Injectable({
    providedIn: 'root',
})
export class PublicInquiryService {
    private http = inject(HttpClient);
    private readonly apiUrl = '/api/v1/inquiries';

    submitInquiry(payload: ContactInquiryPayload): Observable<{ message: string }> {
        return this.http.post<{ message: string }>(this.apiUrl, payload);
    }
}
