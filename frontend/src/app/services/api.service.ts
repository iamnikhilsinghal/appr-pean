import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  getCategories() { return this.http.get<any[]>(`${environment.apiUrl}/categories`); }

  listUsers() { return this.http.get<any[]>(`${environment.apiUrl}/users`); }
  createUser(p: any) { return this.http.post(`${environment.apiUrl}/users`, p); }
  updateUser(id: string, p: any) { return this.http.put(`${environment.apiUrl}/users/${id}`, p); }

  createRequest(form: FormData) { return this.http.post(`${environment.apiUrl}/requests`, form); }
  myRequests() { return this.http.get<any[]>(`${environment.apiUrl}/requests/mine`); }
  getRequest(id: string) { return this.http.get(`${environment.apiUrl}/requests/${id}`); }
  resubmit(id: string, form: FormData) { return this.http.post(`${environment.apiUrl}/requests/${id}/resubmit`, form); }

  inbox() { return this.http.get<any[]>(`${environment.apiUrl}/requests/inbox`); }
  delegate(id: string, body: any) { return this.http.post(`${environment.apiUrl}/requests/${id}/delegate`, body); }
  approve(id: string, body: any) { return this.http.post(`${environment.apiUrl}/requests/${id}/approve`, body); }
  reject(id: string, body: any) { return this.http.post(`${environment.apiUrl}/requests/${id}/reject`, body); }

  statusCounts() { return this.http.get<any[]>(`${environment.apiUrl}/metrics/status-counts`); }
  approverLoad() { return this.http.get<any[]>(`${environment.apiUrl}/metrics/approver-load`); }
}
