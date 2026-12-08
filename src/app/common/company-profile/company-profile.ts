import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, tap, catchError, of, switchMap, timeout } from 'rxjs';
import { CompanyProfile, SocialHandle } from '../../core/models/company-profile.model';
 import { environment } from '../../../environments/environment';
 import { asRecord } from '../../core/api-shape';
import {
  directContactLabel,
  resolveDirectContactUrl,
  resolveSocialUrl,
} from '../../core/contact-links';

/** A social/contact entry with a guaranteed absolute URL. */
export interface ResolvedHandle extends SocialHandle {
  url: string;
}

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

  // Split direct contact methods (phone, email, whatsapp) from social platforms.
  // Entries are normalised into absolute URLs and unusable ones are dropped so
  // the templates can never render a relative/broken href.
  readonly directContacts = computed<ResolvedHandle[]>(() => {
    const handles = this.profileState()?.socialHandles ?? [];
    return handles
      .filter((item) =>
        ['phone', 'email', 'whatsapp'].includes((item.platform ?? '').toLowerCase())
      )
      .map((item) => {
        const url = resolveDirectContactUrl(item.platform, item.handle, item.url);
        if (!url) return null;

        return {
          ...item,
          url,
          handle: directContactLabel(item.platform, item.handle, item.url),
        };
      })
      .filter((item): item is ResolvedHandle => item !== null);
  });

  readonly socialLinks = computed<ResolvedHandle[]>(() => {
    const handles = this.profileState()?.socialHandles ?? [];
    return handles
      .filter(
        (item) => !['phone', 'email', 'whatsapp'].includes((item.platform ?? '').toLowerCase())
      )
      .map((item) => {
        const url = resolveSocialUrl(item.platform, item.handle, item.url);
        return url ? { ...item, url } : null;
      })
      .filter((item): item is ResolvedHandle => item !== null);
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
    return this.http.get<unknown>(this.apiUrl).pipe(
      // The profile is requested on the server too; do not let a cold backend
      // hold the render open indefinitely.
      timeout({ first: 8000 }),
      map((response) => this.unwrapProfile(response)),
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

  /** Unwraps a possibly enveloped profile payload into a CompanyProfile or null. */
  private unwrapProfile(response: unknown): CompanyProfile | null {
    const record = asRecord(response);
    if (!record) return (response as CompanyProfile) ?? null;

    if ('companyName' in record || 'socialHandles' in record) {
      return record as unknown as CompanyProfile;
    }

    for (const key of ['data', 'profile', 'result']) {
      const nested = asRecord(record[key]);
      if (nested && ('companyName' in nested || 'socialHandles' in nested)) {
        return nested as unknown as CompanyProfile;
      }
    }

    return null;
  }

  /**
   * The save endpoints may answer with the saved profile, a bare message, or
   * nothing at all, so fall back to re-reading the profile when the body does
   * not look like a profile.
   */
  private applySaveResponse(response: unknown): Observable<CompanyProfile | null> {
    const saved = this.unwrapProfile(response);
    if (saved) {
      this.profileState.set(saved);
      return of(saved);
    }

    return this.loadProfile(true);
  }
}
