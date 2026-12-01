import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, tap, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse } from '../models/models';

const API = environment.apiUrl;

@Injectable({ providedIn: 'root' })
export class AdminAuthService {
  isLoggedIn$ = new BehaviorSubject<boolean>(this.hasToken());
  currentAdmin$ = new BehaviorSubject<LoginResponse | null>(this.loadAdmin());

  constructor(private http: HttpClient, private router: Router) {}

  // POST /api/admin/auth/login
  login(data: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${API}/api/admin/auth/login`, data).pipe(
      tap(res => {
        localStorage.setItem('admin_token', res.token);
        localStorage.setItem('admin_info', JSON.stringify(res));
        this.isLoggedIn$.next(true);
        this.currentAdmin$.next(res);
      })
    );
  }

  logout(): void {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_info');
    this.isLoggedIn$.next(false);
    this.currentAdmin$.next(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null { return localStorage.getItem('admin_token'); }
  getAdmin(): LoginResponse | null { return this.currentAdmin$.value; }

  private hasToken(): boolean { return !!localStorage.getItem('admin_token'); }

  private loadAdmin(): LoginResponse | null {
    try {
      const raw = localStorage.getItem('admin_info');
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }
}

