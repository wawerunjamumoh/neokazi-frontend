import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap, switchMap, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { AuthResponse, LoginRequest, RegisterUserRequest, User } from '../models/auth.model';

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
        const accessToken = res.tokens?.accessToken ?? res.accessToken;
        const refreshToken = res.tokens?.refreshToken ?? res.refreshToken;

        if (!accessToken) {
            throw new Error('Authentication response did not include an access token.');
        }

        localStorage.setItem('access_token', accessToken);
        if (refreshToken) {
            localStorage.setItem('refresh_token', refreshToken);
        }
    }

    login(credentials: LoginRequest) {
        return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials).pipe(
            tap((res) => this.setTokens(res)),
            switchMap((res) => {
                if (res.user?.role) {
                    this._currentUser.set(res.user);
                    return of(res.user);
                }

                const token = this.getToken();
                if (!token) return of(null);

                // The login endpoint returns tokens only. Load the profile for role data,
                // then fall back to role claims in the access token if /auth/me is unavailable.
                return this.fetchUserProfile().pipe(
                    switchMap((user) => {
                        if (user?.role) return of(user);

                        const tokenUser = this.userFromToken(token);
                        if (tokenUser) this._currentUser.set(tokenUser);
                        return of(tokenUser);
                    }),
                    catchError(() => {
                        const tokenUser = this.userFromToken(token);
                        if (tokenUser) this._currentUser.set(tokenUser);
                        return of(tokenUser);
                    })
                );
            })
        );
    }

    register(payload: RegisterUserRequest) {
        return this.http.post<User>(`${this.apiUrl}/register`, payload);
    }

    fetchMe() {
        if (!this.getToken()) return of(null);

        return this.fetchUserProfile().pipe(
            catchError(() => {
                this.clearSession();
                return of(null);
            })
        );
    }

    private fetchUserProfile() {
        return this.http.get<User>(`${this.apiUrl}/me`).pipe(
            tap((user) => this._currentUser.set(user))
        );
    }

    private userFromToken(token: string): User | null {
        try {
            const payload = token.split('.')[1];
            if (!payload) return null;

            const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
            const claims = JSON.parse(atob(base64)) as Record<string, unknown>;
            const nestedUser = claims['user'] && typeof claims['user'] === 'object'
                ? claims['user'] as Record<string, unknown>
                : {};
            const roles = claims['roles'];
            const rawRole = claims['role'] ?? claims['userRole'] ?? nestedUser['role']
                ?? (Array.isArray(roles) ? roles[0] : undefined);

            if (rawRole !== 'ADMIN' && rawRole !== 'AGENT') return null;

            const id = claims['sub'] ?? claims['id'] ?? nestedUser['id'];
            const email = claims['email'] ?? nestedUser['email'];
            const name = claims['name'] ?? nestedUser['name'] ?? email ?? id;

            return {
                id: typeof id === 'string' ? id : '',
                email: typeof email === 'string' ? email : '',
                name: typeof name === 'string' ? name : '',
                role: rawRole
            };
        } catch {
            return null;
        }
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
