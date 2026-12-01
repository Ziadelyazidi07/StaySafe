import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.getToken();
  const urlLower = req.url.toLowerCase();

  // Routes that should NOT have Authorization header
  const isPublicRoute =
    urlLower.includes('/api/auth/login') ||
    urlLower.includes('/api/auth/register') ||
    urlLower.includes('/api/auth/refresh') ||
    urlLower.includes('/api/auth/google') ||
    urlLower.includes('/api/auth/forgot-password') ||
    urlLower.includes('/api/auth/reset-password') ||
    urlLower.includes('/api/auth/confirm-email') ||
    urlLower.includes('/api/plans');  // plans are public

  const authReq =
    token && !isPublicRoute
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

  return next(authReq).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && !isPublicRoute) {
        return auth.refreshToken().pipe(
          switchMap(() => {
            const newToken = auth.getToken();
            if (!newToken) {
              auth.logout();
              return throwError(() => err);
            }
            const retryReq = req.clone({
              setHeaders: { Authorization: `Bearer ${newToken}` }
            });
            return next(retryReq);
          }),
          catchError(() => {
            auth.logout();
            return throwError(() => err);
          })
        );
      }
      return throwError(() => err);
    })
  );
};

