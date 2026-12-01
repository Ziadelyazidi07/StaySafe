import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, tap, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AuthResponse, RegisterRequest, ResetPasswordRequest, UserInfo
} from '../models/models';

const API = environment.apiUrl;

@Injectable({ providedIn: 'root' })
export class AuthService {
  isLoggedIn$ = new BehaviorSubject<boolean>(this.hasToken());
  currentUser$ = new BehaviorSubject<UserInfo | null>(this.loadUser());

  constructor(private http: HttpClient, private router: Router) {}

  // POST /api/auth/register — backend sends confirmation email, returns message
  register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API}/api/auth/register`, data);
  }

  // POST /api/auth/login — returns { token, expiresAtUtc, refreshToken, refreshTokenExpiresAt }
  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API}/api/auth/login`, { email, password }).pipe(
      tap(res => {
        if (res.token) {
          this.saveTokens(res.token, res.refreshToken);
          this.fetchAndSaveUser();
        }
      })
    );
  }

  // POST /api/auth/google — { idToken }
  loginWithGoogle(idToken: string): Observable<any> {
    return this.http.post<any>(`${API}/api/auth/google`, { idToken }).pipe(
      tap(res => {
        if (res.token) {
          this.saveTokens(res.token, res.refreshToken);
          this.fetchAndSaveUser();
        }
      })
    );
  }

  // POST /api/auth/refresh — { refreshToken }
  refreshToken(): Observable<AuthResponse> {
    const token = localStorage.getItem('refresh_token') || '';
    return this.http.post<AuthResponse>(`${API}/api/auth/refresh`, { refreshToken: token }).pipe(
      tap(res => this.saveTokens(res.token, res.refreshToken))
    );
  }

  // POST /api/auth/logout — { refreshToken }
  logout(): void {
    const refreshToken = localStorage.getItem('refresh_token');
    if (refreshToken) {
      this.http.post(`${API}/api/auth/logout`, { refreshToken }).subscribe({ error: () => {} });
    }
    this.clearSession();
    this.router.navigate(['/login']);
  }

  // POST /api/auth/forgot-password — { email }
  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${API}/api/auth/forgot-password`, { email });
  }

  // POST /api/auth/reset-password — { email, token, newPassword }
  resetPassword(data: ResetPasswordRequest): Observable<any> {
    return this.http.post(`${API}/api/auth/reset-password`, data);
  }

  getToken(): string | null { return localStorage.getItem('access_token'); }
  getUser(): UserInfo | null { return this.currentUser$.value; }

  updateLocalUser(partial: Partial<UserInfo>): void {
    const current = this.currentUser$.value;
    if (current) this.saveUser({ ...current, ...partial });
  }

  saveUser(user: UserInfo): void {
    localStorage.setItem('current_user', JSON.stringify(user));
    this.currentUser$.next(user);
  }

  private fetchAndSaveUser(): void {
    this.http.get<any>(`${API}/api/profile`).subscribe({
      next: (p) => this.saveUser({ fullName: p.fullName, email: p.email, phoneNumber: p.phone }),
      error: () => {}
    });
  }

  private hasToken(): boolean { return !!localStorage.getItem('access_token'); }

  private saveTokens(access: string, refresh: string): void {
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
    this.isLoggedIn$.next(true);
  }

  private clearSession(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('current_user');
    this.isLoggedIn$.next(false);
    this.currentUser$.next(null);
  }

  private loadUser(): UserInfo | null {
    try {
      const raw = localStorage.getItem('current_user');
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }
}

