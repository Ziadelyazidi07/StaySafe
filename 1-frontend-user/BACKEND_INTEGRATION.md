# 🔗 Guide d'intégration Backend — StaySafe

## Stack
- **Frontend** : Angular 20 + Tailwind CSS 4
- **Backend** : .NET 9 / ASP.NET Core — `http://localhost:5000`
- **Auth** : JWT Access Token + Refresh Token + Google OAuth

---

## 1. Environnement Angular

Crée `src/environments/environment.ts` :
```ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:5000'
};
```

---

## 2. Service Auth — `src/app/core/services/auth.service.ts`

```ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = environment.apiUrl;
  private tokenKey = 'access_token';
  private refreshKey = 'refresh_token';

  isLoggedIn$ = new BehaviorSubject<boolean>(this.hasToken());

  constructor(private http: HttpClient, private router: Router) {}

  login(email: string, password: string) {
    return this.http.post<any>(`${this.api}/api/auth/login`, { email, password }).pipe(
      tap(res => this.saveTokens(res.accessToken, res.refreshToken))
    );
  }

  register(data: { fullName: string; email: string; password: string }) {
    return this.http.post(`${this.api}/api/auth/register`, data);
  }

  forgotPassword(email: string) {
    return this.http.post(`${this.api}/api/auth/forgot-password`, { email });
  }

  refreshToken() {
    const token = localStorage.getItem(this.refreshKey);
    return this.http.post<any>(`${this.api}/api/auth/refresh`, { refreshToken: token }).pipe(
      tap(res => this.saveTokens(res.accessToken, res.refreshToken))
    );
  }

  logout() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.refreshKey);
    this.isLoggedIn$.next(false);
    this.router.navigate(['/login']);
  }

  loginWithGoogle() {
    // Redirect to backend Google OAuth endpoint
    window.location.href = `${this.api}/api/auth/google`;
  }

  getToken() { return localStorage.getItem(this.tokenKey); }
  private hasToken() { return !!localStorage.getItem(this.tokenKey); }
  private saveTokens(access: string, refresh: string) {
    localStorage.setItem(this.tokenKey, access);
    localStorage.setItem(this.refreshKey, refresh);
    this.isLoggedIn$.next(true);
  }
}
```

---

## 3. Intercepteur HTTP — `src/app/core/interceptors/auth.interceptor.ts`

```ts
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.getToken();

  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401) {
        return auth.refreshToken().pipe(
          switchMap(() => {
            const retried = req.clone({
              setHeaders: { Authorization: `Bearer ${auth.getToken()}` }
            });
            return next(retried);
          }),
          catchError(() => { auth.logout(); return throwError(() => err); })
        );
      }
      return throwError(() => err);
    })
  );
};
```

Ajoute l'intercepteur dans `app.config.ts` :
```ts
import { withInterceptors } from '@angular/common/http';
import { authInterceptor } from './core/interceptors/auth.interceptor';

provideHttpClient(withInterceptors([authInterceptor]))
```

---

## 4. Guard Auth — `src/app/core/guards/auth.guard.ts`

```ts
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.getToken()) return true;
  return router.createUrlTree(['/login']);
};
```

Applique-le dans `app.routes.ts` :
```ts
{ path: 'profile', component: Profile, canActivate: [authGuard] },
{ path: 'checkout', component: Checkout, canActivate: [authGuard] },
```

---

## 5. Service Subscriptions

```ts
// src/app/core/services/subscription.service.ts
@Injectable({ providedIn: 'root' })
export class SubscriptionService {
  private api = environment.apiUrl;
  constructor(private http: HttpClient) {}

  getPlans()         { return this.http.get(`${this.api}/api/plans`); }
  getMySubscription(){ return this.http.get(`${this.api}/api/subscriptions/me`); }
  startSubscription(planId: string, paymentMethod: string) {
    return this.http.post(`${this.api}/api/subscriptions/start`, { planId, paymentMethod });
  }
}
```

---

## 6. CORS — Backend `Program.cs`

Assure-toi que le backend autorise Angular :
```csharp
builder.Services.AddCors(options => {
    options.AddPolicy("AllowAngular", policy => {
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyMethod()
              .AllowAnyHeader()
              .AllowCredentials();
    });
});
// ...
app.UseCors("AllowAngular");
```

---

## 7. Endpoints Backend utilisés par le frontend

| Page | Méthode | Endpoint |
|------|---------|----------|
| Login | POST | `/api/auth/login` |
| Register | POST | `/api/auth/register` |
| Refresh token | POST | `/api/auth/refresh` |
| Forgot password | POST | `/api/auth/forgot-password` |
| Google OAuth | GET redirect | `/api/auth/google` |
| Liste plans | GET | `/api/plans` |
| Ma subscription | GET | `/api/subscriptions/me` |
| Démarrer subscription | POST | `/api/subscriptions/start` |
| Paiement | POST | `/api/payments/confirm` |
| Mon profil | GET | `/api/profile/me` |
| Modifier profil | PUT | `/api/profile` |

---

## 8. Hangfire Dashboard

Le problème Hangfire est souvent un conflit de CORS ou de middleware order.
Dans `Program.cs`, vérifie que l'ordre est :
```csharp
app.UseCors("AllowAngular");   // ← avant Hangfire
app.UseAuthentication();
app.UseAuthorization();
app.UseHangfireDashboard("/hangfire", new DashboardOptions {
    Authorization = new[] { new HangfireAuthorizationFilter() }
});
```
