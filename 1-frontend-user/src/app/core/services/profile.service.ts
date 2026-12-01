import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ProfileResponse, UpdateProfileRequest } from '../models/models';

const API = environment.apiUrl;

@Injectable({ providedIn: 'root' })
export class ProfileService {
  constructor(private http: HttpClient) {}

  // GET /api/profile — requires auth
  getProfile(): Observable<ProfileResponse> {
    return this.http.get<ProfileResponse>(`${API}/api/profile`);
  }

  // PUT /api/profile — requires auth — { fullName, phone }
  updateProfile(data: { fullName: string; phone?: string; newPassword?: string }): Observable<any> {
    return this.http.put<any>(`${API}/api/profile`, data);
  }

  // DELETE /api/profile — requires auth
  deleteAccount(): Observable<any> {
    return this.http.delete(`${API}/api/profile`);
  }
}

