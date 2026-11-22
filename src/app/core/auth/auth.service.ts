import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap, switchMap, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { AuthResponse, LoginRequest, User } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private http = inject(HttpClient);
    private router = inject(Router);
    private readonly apiUrl = `${environment.apiUrl}/auth`;

    // Private writable state
    private _currentUser = signal<User | null>(null);

    // Public read-only signals for components & guards
    readonly currentUser = this._currentUser.asReadonly();
    readonly isAuthenticated = computed(() => this._currentUser() !== null);
    readonly userRole = computed(() => this._currentUser()?.role ?? null);

    getToken(): string | null {
        return localStorage.getItem('access_token');
    }

    private setTokens(res: AuthResponse) {
        localStorage.setItem('access_token', res.accessToken);
        if (res.refreshToken) {
            localStorage.setItem('refresh_token', res.refreshToken);
        }
    }

    login(credentials: LoginRequest) {
        return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials).pipe(
            tap(res => this.setTokens(res)),
            // Immediately fetch /auth/me to guarantee we have the full user & role object
            switchMap(() => this.fetchMe())
        );
    }

    fetchMe() {
        if (!this.getToken()) return of(null);

        return this.http.get<User>(`${this.apiUrl}/me`).pipe(
            tap(user => this._currentUser.set(user)),
            catchError(() => {
                this.clearSession();
                return of(null);
            })
        );
    }

    refreshToken() {
        const refreshToken = localStorage.getItem('refresh_token');
        return this.http.post<AuthResponse>(`${this.apiUrl}/refresh`, { refreshToken }).pipe(
            tap(res => this.setTokens(res))
        );
    }

    logout() {
        this.http.post(`${this.apiUrl}/logout`, {}).subscribe({
            complete: () => this.clearSession(),
            error: () => this.clearSession()
        });
    }

    clearSession() {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        this._currentUser.set(null);
        this.router.navigate(['/login']);
    }
}
