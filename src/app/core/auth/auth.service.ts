import { Injectable, inject, signal, computed, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap, switchMap, catchError, map, of, throwError, timeout, finalize, shareReplay, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, LoginRequest, RegisterUserRequest, UpdateProfileRequest, User } from '../models/auth.model';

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

    /** Shared in-flight refresh so concurrent 401s only rotate the token once. */
    private refreshInFlight: Observable<AuthResponse> | null = null;

    private readonly platformId = inject(PLATFORM_ID);

    /** localStorage is unavailable while server-rendering; callers degrade to null. */
    private get storage(): Storage | null {
        return isPlatformBrowser(this.platformId) ? localStorage : null;
    }

    getToken(): string | null {
        return this.storage?.getItem('access_token') ?? null;
    }

    private setTokens(res: AuthResponse) {
        const accessToken = res.tokens?.accessToken ?? res.accessToken;
        const refreshToken = res.tokens?.refreshToken ?? res.refreshToken;

        if (!accessToken) {
            throw new Error('Authentication response did not include an access token.');
        }

        this.storage?.setItem('access_token', accessToken);
        if (refreshToken) {
            this.storage?.setItem('refresh_token', refreshToken);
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

    /** Updates the signed-in user's own account record. */
    updateProfile(payload: UpdateProfileRequest) {
        const current = this._currentUser();
        if (!current?.id) {
            return throwError(() => new Error('You need to be signed in to update your profile.'));
        }

        const usersUrl = `${environment.apiUrl}/users`;

        return this.http.patch<User | { user: User }>(`${usersUrl}/${current.id}`, payload).pipe(
            // The admin console updates users through /users/:id. If that route is
            // restricted to admins, fall back to the self-service alias.
            catchError((error) => {
                const status = (error as { status?: number }).status;
                if (status === 403 || status === 404) {
                    return this.http.patch<User | { user: User }>(`${usersUrl}/me`, payload);
                }
                return throwError(() => error);
            }),
            map((res): User => ('user' in res && res.user ? res.user : (res as User))),
            // Some responses omit untouched fields, so keep the local copy intact.
            map((updated): User => ({ ...current, ...payload, ...updated })),
            tap((user) => this._currentUser.set(user))
        );
    }

    fetchMe() {
        if (!this.getToken()) return of(null);

        // Never block app bootstrap for long: a cold backend should not hold the
        // first paint hostage. Fall back to the claims inside the access token.
        return this.fetchUserProfile().pipe(
            timeout({ first: 5000 }),
            catchError(() => {
                const token = this.getToken();
                const fromToken = token ? this.userFromToken(token) : null;

                if (fromToken) {
                    this._currentUser.set(fromToken);
                    return of(fromToken);
                }

                this.clearSession();
                return of(null);
            })
        );
    }

    private fetchUserProfile() {
        return this.http.get<User | { user: User }>(`${this.apiUrl}/me`).pipe(
            map((res): User => ('user' in res && res.user ? res.user : (res as User))),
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

    /**
     * Refreshes the access token, sharing one request between every caller.
     * Without this, a page that fires several requests with an expired token
     * triggers one refresh per failed request, which can invalidate its own
     * rotating refresh token.
     */
    refreshToken(): Observable<AuthResponse> {
        if (this.refreshInFlight) {
            return this.refreshInFlight;
        }

        const refreshToken = this.storage?.getItem('refresh_token');
        if (!refreshToken) {
            return throwError(() => new Error('No refresh token available.'));
        }

        this.refreshInFlight = this.http
            .post<AuthResponse>(`${this.apiUrl}/refresh`, { refreshToken })
            .pipe(
                tap(res => this.setTokens(res)),
                finalize(() => (this.refreshInFlight = null)),
                shareReplay({ bufferSize: 1, refCount: false })
            );

        return this.refreshInFlight;
    }

    /** Clears the session and returns to the public site. */
    logout() {
        this.http.post(`${this.apiUrl}/logout`, {}).subscribe({
            complete: () => this.clearSession(),
            error: () => this.clearSession()
        });
        this.router.navigate(['/']);
    }

    /**
     * Drops the tokens and the current user without navigating. Navigation is the
     * caller's decision: a background 401 should not yank the user out of a form.
     */
    clearSession() {
        this.storage?.removeItem('access_token');
        this.storage?.removeItem('refresh_token');
        this._currentUser.set(null);
        this.refreshInFlight = null;
    }
}
