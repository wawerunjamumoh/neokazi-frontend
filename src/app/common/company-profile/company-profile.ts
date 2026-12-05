import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, of, switchMap } from 'rxjs';
import { CompanyProfile } from '../../core/models/company-profile.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class CompanyProfileService {
  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/company/profile`;

  // Reactive state signal
  private profileState = signal<CompanyProfile | null>(null);
  private loadingState = signal<boolean>(false);

  // Public read-only signals for Footer, Public Profile & Admin Dashboard
  readonly profile = this.profileState.asReadonly();
  readonly isLoading = this.loadingState.asReadonly();

  // Split direct contact methods (phone, email, whatsapp) from social platforms
  readonly directContacts = computed(() => {
    const handles = this.profileState()?.socialHandles ?? [];
    return handles.filter((item) =>
      ['phone', 'email', 'whatsapp'].includes(item.platform.toLowerCase())
    );
  });

  readonly socialLinks = computed(() => {
    const handles = this.profileState()?.socialHandles ?? [];
    return handles.filter(
      (item) => !['phone', 'email', 'whatsapp'].includes(item.platform.toLowerCase())
    );
  });

  /**
   * Call once in AppComponent (or APP_INITIALIZER) to populate the app.
   * Subsequent calls skip the HTTP request unless forceRefresh is true.
   */
  loadProfile(forceRefresh = false): Observable<CompanyProfile | null> {
    if (this.profileState() && !forceRefresh) {
      return of(this.profileState());
    }

    this.loadingState.set(true);
    return this.http.get<CompanyProfile>(this.apiUrl).pipe(
      tap((data) => {
        this.profileState.set(data);
        this.loadingState.set(false);
      }),
      catchError((err) => {
        console.error('Failed to load company profile:', err);
        this.loadingState.set(false);
        return of(null);
      })
    );
  }

  /** Creates the company profile when none exists yet (first-time admin setup). */
  createProfile(created: Partial<CompanyProfile>): Observable<CompanyProfile | null> {
    return this.http.post<unknown>(this.apiUrl, created).pipe(
      switchMap((response) => this.applySaveResponse(response))
    );
  }

  /**
   * Used in your Admin Dashboard: updates backend & refreshes Footer immediately.
   * The API exposes PATCH (PUT is not a registered route).
   */
  updateProfile(updated: Partial<CompanyProfile>): Observable<CompanyProfile | null> {
    return this.http.patch<unknown>(this.apiUrl, updated).pipe(
      switchMap((response) => this.applySaveResponse(response))
    );
  }

  /**
   * The save endpoints may answer with the saved profile, a bare message, or
   * nothing at all, so fall back to re-reading the profile when the body does
   * not look like a profile.
   */
  private applySaveResponse(response: unknown): Observable<CompanyProfile | null> {
    if (response && typeof response === 'object' && 'companyName' in response) {
      const saved = response as CompanyProfile;
      this.profileState.set(saved);
      return of(saved);
    }

    return this.loadProfile(true);
  }
}
