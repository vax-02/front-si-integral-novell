import { Injectable } from '@angular/core';
import { API_ENDPOINTS } from '../config/api-endpoints';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from '../core/services/auth.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PayService {
  private apiUrl = API_ENDPOINTS;
  constructor(
    private http: HttpClient,
    private auth: AuthService,
  ) {}

  getPays(studentId: number): Observable<any> {
    return this.http.get(`${this.apiUrl.pays.index}?student_id=${studentId}`, {
      headers: this.getHeaders(),
    });
  }

  getDataCards(): Observable<any> {
    return this.http.get(`${this.apiUrl.pays.index}/cards`, {
      headers: this.getHeaders(),
    });
  }

  getDashboardData(params: { gestion?: number; career_id?: number | null } = {}): Observable<any> {
    const clean: any = {};
    if (params.gestion) clean.gestion = params.gestion;
    if (params.career_id) clean.career_id = params.career_id;
    return this.http.get(this.apiUrl.dashboard, {
      headers: this.getHeaders(),
      params: clean,
    });
  }

  getPublicationSummary(params: { gestion?: number; career_id?: number | null } = {}): Observable<any> {
    const clean: any = {};
    if (params.gestion) clean.gestion = params.gestion;
    if (params.career_id) clean.career_id = params.career_id;
    return this.http.get(this.apiUrl.dashboardPublicationSummary, {
      headers: this.getHeaders(),
      params: clean,
    });
  }

  createPay(data: any): Observable<any> {
    return this.http.post(this.apiUrl.pays.store, data, {
      headers: this.getHeaders(),
    });
  }


  anularPay(payId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl.pays.index}/${payId}`, {
      headers: this.getHeaders(),
    });
  }

  getReceipt(payId:number): Observable<Blob> {
    return this.http.get(`${this.apiUrl.pays.index}/${payId}/receipt`, {
      responseType: 'blob',
      headers: this.getHeaders(true)
    });
  }

  getMyPays(): Observable<any> {
    return this.http.get(`${this.apiUrl.pays.myPays}`, {
      headers: this.getHeaders(),
    });
  }

  getMyWorkshops(): Observable<any> {
    return this.http.get(`${this.apiUrl.pays.myWorkshops}`, {
      headers: this.getHeaders(),
    });
  }
  private getHeaders(pdf = false) {
    return new HttpHeaders({
      Authorization: `Bearer ${this.auth.token}`,
      ...(pdf ? { 'Accept': 'application/pdf' } : {}),
    });
  }
}
