import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  DashboardStats, SyncedUser, SyncedSubscription,
  SyncedPayment, AuditLog, PageResponse
} from '../models/models';

const API = environment.apiUrl;

@Injectable({ providedIn: 'root' })
export class DashboardService {
  constructor(private http: HttpClient) {}
  getStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${API}/api/admin/dashboard/stats`);
  }
}

@Injectable({ providedIn: 'root' })
export class UsersService {
  constructor(private http: HttpClient) {}

  getAll(): Observable<SyncedUser[]> {
    return this.http.get<SyncedUser[]>(`${API}/api/admin/users`);
  }

  getById(id: string): Observable<SyncedUser> {
    return this.http.get<SyncedUser>(`${API}/api/admin/users/${id}`);
  }

  toggleActive(id: string): Observable<SyncedUser> {
    return this.http.put<SyncedUser>(`${API}/api/admin/users/${id}/toggle-active`, {});
  }

  changeRole(id: string, role: string): Observable<SyncedUser> {
    return this.http.put<SyncedUser>(`${API}/api/admin/users/${id}/role`, { role });
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${API}/api/admin/users/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class SubscriptionsService {
  constructor(private http: HttpClient) {}

  getAll(status?: string): Observable<SyncedSubscription[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http.get<SyncedSubscription[]>(`${API}/api/admin/subscriptions`, { params });
  }

  getById(id: string): Observable<SyncedSubscription> {
    return this.http.get<SyncedSubscription>(`${API}/api/admin/subscriptions/${id}`);
  }

  cancel(id: string): Observable<SyncedSubscription> {
    return this.http.put<SyncedSubscription>(`${API}/api/admin/subscriptions/${id}/cancel`, {});
  }
}

@Injectable({ providedIn: 'root' })
export class PaymentsService {
  constructor(private http: HttpClient) {}

  getAll(status?: string): Observable<SyncedPayment[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http.get<SyncedPayment[]>(`${API}/api/admin/payments`, { params });
  }

  getById(id: string): Observable<SyncedPayment> {
    return this.http.get<SyncedPayment>(`${API}/api/admin/payments/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class AuditService {
  constructor(private http: HttpClient) {}

  getAll(page = 0, size = 20): Observable<PageResponse<AuditLog>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PageResponse<AuditLog>>(`${API}/api/admin/audit`, { params });
  }
}

