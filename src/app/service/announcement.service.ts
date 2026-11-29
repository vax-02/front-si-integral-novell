import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../config/api-endpoints';
import { AuthService } from '../core/services/auth.service';

@Injectable({
  providedIn: 'root',
})
export class AnnouncementService {
  private apiUrl = API_ENDPOINTS.announcements;

  constructor(
    private http: HttpClient,
    private auth: AuthService,
  ) {}

  getAnnouncements(category?: string): Observable<any> {
    let url = this.apiUrl.index;
    if (category && category !== 'Todos') {
      url += `?category=${encodeURIComponent(category)}`;
    }
    return this.http.get<any>(url, { headers: this.getHeaders() });
  }

  create(payload: FormData): Observable<any> {
    return this.http.post<any>(this.apiUrl.store, payload, { headers: this.getHeaders() });
  }

  update(id: number, payload: FormData): Observable<any> {
    // Laravel interpreta _method sobre POST para soportar PUT con archivos.
    payload.append('_method', 'PUT');
    return this.http.post<any>(this.apiUrl.update(id), payload, { headers: this.getHeaders() });
  }

  delete(id: number): Observable<any> {
    return this.http.delete<any>(this.apiUrl.delete(id), { headers: this.getHeaders() });
  }

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.auth.token}`,
    });
  }
}
