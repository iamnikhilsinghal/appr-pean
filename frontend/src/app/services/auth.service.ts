import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { jwtDecode } from 'jwt-decode';

export type Role = 'user' | 'approver' | 'admin';
interface LoginRes {
  token: string;
  user: { id: string; role: Role; name: string; email: string };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private key = 'token';
  constructor(private http: HttpClient) {}

  login(email: string, password: string) {
    return this.http.post<LoginRes>(`${environment.apiUrl}/auth/login`, { email, password });
  }

  setToken(token: string) {
    localStorage.setItem(this.key, token);
  }
  getToken(): string | null {
    return localStorage.getItem(this.key);
  }
  logout() {
    localStorage.removeItem(this.key);
  }

  currentUser() {
    const token = this.getToken();
    if (!token) return null;
    try {
      const payload: any = jwtDecode(token);
      return {
        id: payload.id,
        name: payload.name,
        email: payload.email,
        role: payload.role as Role,
      };
    } catch {
      return null;
    }
  }

  isLoggedIn() {
    return !!this.currentUser();
  }
  hasRole(...roles: Role[]) {
    const u = this.currentUser();
    return !!u && roles.includes(u.role);
  }
}
