import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { LoginRequest, RegisterRequest, AuthResponse, ApiResponse } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  login(payload: LoginRequest): Observable<AuthResponse> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.apiUrl}/auth/login`, payload).pipe(
      map(res => res.data),
      tap(data => {
        localStorage.setItem('hq_token', data.token);
        localStorage.setItem('hq_user', JSON.stringify(data));
      })
    );
  }

  register(payload: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.apiUrl}/auth/register`, payload).pipe(
      map(res => res.data),
      tap(data => {
        localStorage.setItem('hq_token', data.token);
        localStorage.setItem('hq_user', JSON.stringify(data));
      })
    );
  }

  logout(): void {
    localStorage.removeItem('hq_token');
    localStorage.removeItem('hq_user');
  }

  getToken(): string | null {
    return localStorage.getItem('hq_token');
  }

  getCurrentUser(): AuthResponse | null {
    const u = localStorage.getItem('hq_user');
    return u ? JSON.parse(u) : null;
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getRole(): string {
    return this.getCurrentUser()?.role ?? '';
  }

  isAdmin(): boolean { return this.getRole() === 'ROLE_ADMIN'; }
  isHr(): boolean    { return this.getRole() === 'ROLE_HR'; }
  isCandidate(): boolean { return this.getRole() === 'ROLE_CANDIDATE'; }
}
