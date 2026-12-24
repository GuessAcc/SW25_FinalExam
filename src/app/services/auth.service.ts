import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthResponse, AuthUser } from '../models/auth.model';

const TOKEN_STORAGE_KEY = 'cozastore_auth_token_v1';
const USER_STORAGE_KEY = 'cozastore_auth_user_v1';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/auth`;

  readonly token = signal<string | null>(this.loadToken());
  readonly user = signal<AuthUser | null>(this.loadUser());

  readonly isAuthenticated = computed(() => Boolean(this.token() && this.user()));
  readonly isAdmin = computed(() => this.user()?.role === 'admin' && Boolean(this.token()));
  readonly isCustomer = computed(() => this.user()?.role === 'customer' && Boolean(this.token()));

  constructor() {
    if (this.token()) {
      this.refreshSession();
    }
  }

  register(fullName: string, email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.baseUrl}/register`, { fullName, email, password })
      .pipe(tap((res) => this.setSession(res)));
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.baseUrl}/login`, { email, password })
      .pipe(tap((res) => this.setSession(res)));
  }

  adminLogin(email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.baseUrl}/admin/login`, { email, password })
      .pipe(tap((res) => this.setSession(res)));
  }

  logout(): void {
    this.token.set(null);
    this.user.set(null);
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }

  refreshSession(): void {
    this.http.get<{ user: AuthUser }>(`${this.baseUrl}/me`).subscribe({
      next: (res) => {
        if (res.user) {
          this.user.set(res.user);
          try {
            localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.user));
          } catch {
            // ignore
          }
        }
      },
      error: (err) => {
        if (err?.status === 401) {
          this.logout();
        }
      },
    });
  }

  private setSession(res: AuthResponse): void {
    this.token.set(res.token);
    this.user.set(res.user);
    try {
      localStorage.setItem(TOKEN_STORAGE_KEY, res.token);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.user));
    } catch {
      // ignore storage errors
    }
  }

  private loadToken(): string | null {
    try {
      return localStorage.getItem(TOKEN_STORAGE_KEY);
    } catch {
      return null;
    }
  }

  private loadUser(): AuthUser | null {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  }
}
