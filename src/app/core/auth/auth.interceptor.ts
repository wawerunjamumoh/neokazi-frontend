import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const token = authService.getToken();

    // Only attach token to requests going to OUR backend API
    // (Crucial later so we don't send our JWT to AWS S3 / Cloudflare presigned URLs!)
    const isApiRequest = req.url.startsWith(environment.apiUrl);

    // attach bearer token
    let authReq = req;
    if (token && isApiRequest) {
        authReq = req.clone({
            setHeaders: { Authorization: `Bearer ${token}` }
        });
    }

    // if token is expired(401),refresh silently and retry
    return next(authReq).pipe(
        catchError((error: HttpErrorResponse) => {
            // If we get a 401 and it wasn't already a login or refresh attempt
            const isAuthEndpoint = req.url.includes('/auth/login') || req.url.includes('/auth/refresh');

            if (error.status === 401 && isApiRequest && !isAuthEndpoint) {
                return authService.refreshToken().pipe(
                    switchMap((res) => {
                        const accessToken = res.tokens?.accessToken ?? res.accessToken;
                        if (!accessToken) {
                            return throwError(() => new Error('Refresh response did not include an access token.'));
                        }

                        // Retry the original failed request with the brand-new accessToken
                        const retryReq = req.clone({
                            setHeaders: { Authorization: `Bearer ${accessToken}` }
                        });
                        return next(retryReq);
                    }),
                    catchError((refreshErr) => {
                        // Refresh token also expired -> drop the session and send
                        // the user somewhere that explains why.
                        authService.clearSession();
                        router.navigate(['/login']);
                        return throwError(() => refreshErr);
                    })
                );
            }

            return throwError(() => error);
        })
    );
};
