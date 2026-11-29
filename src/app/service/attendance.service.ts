import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../config/api-endpoints';
import { AuthService } from '../core/services/auth.service';

export interface DocenteSchedule {
  id?: number;
  day: string;
  entry_time: string;
  is_active?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class AttendanceService {
  constructor(
    private http: HttpClient,
    private auth: AuthService,
  ) {}

  importAttendance(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(API_ENDPOINTS.attendance.import, formData, {
      headers: new HttpHeaders({ Authorization: `Bearer ${this.auth.token}` }),
    });
  }

  getPersonal(page = 1, perPage = 10, search = ''): Observable<any> {
    return this.http.get<any>(API_ENDPOINTS.attendance.personal, {
      params: { page, per_page: perPage, search } as any,
      headers: this.getHeaders(),
    });
  }

  validateAttendance(from: string, to: string, personalId?: number): Observable<any> {
    const params: any = { from, to };
    if (personalId) params.personal_id = personalId;
    return this.http.get(API_ENDPOINTS.attendance.validate, {
      params,
      headers: this.getHeaders(),
    });
  }

  updatePersonalConfig(userId: number, pin: string, minutes: number): Observable<any> {
    return this.http.put(
      API_ENDPOINTS.attendance.personalConfig(userId),
      { pin, minutes },
      { headers: this.getHeaders() },
    );
  }

  getPersonalSchedules(userId: number): Observable<any> {
    return this.http.get(API_ENDPOINTS.attendance.personalSchedules(userId), {
      headers: this.getHeaders(),
    });
  }

  storePersonalSchedule(userId: number, schedule: DocenteSchedule): Observable<any> {
    return this.http.post(
      API_ENDPOINTS.attendance.personalSchedules(userId),
      schedule,
      { headers: this.getHeaders() },
    );
  }

  deletePersonalSchedule(scheduleId: number): Observable<any> {
    return this.http.delete(API_ENDPOINTS.attendance.deletePersonalSchedule(scheduleId), {
      headers: this.getHeaders(),
    });
  }

  updateConfig(docenteId: number, pin: string, minutes: number): Observable<any> {
    return this.http.put(
      API_ENDPOINTS.attendance.config(docenteId),
      { pin, minutes },
      { headers: this.getHeaders() },
    );
  }

  getSchedules(docenteId: number): Observable<any> {
    return this.http.get(
      API_ENDPOINTS.attendance.schedules(docenteId),
      { headers: this.getHeaders() },
    );
  }

  storeSchedule(docenteId: number, schedule: DocenteSchedule): Observable<any> {
    return this.http.post(
      API_ENDPOINTS.attendance.schedules(docenteId),
      schedule,
      { headers: this.getHeaders() },
    );
  }

  deleteSchedule(scheduleId: number): Observable<any> {
    return this.http.delete(
      API_ENDPOINTS.attendance.deleteSchedule(scheduleId),
      { headers: this.getHeaders() },
    );
  }

  myAttendance(from: string, to: string): Observable<any> {
    return this.http.get(API_ENDPOINTS.attendance.myAttendance, {
      params: { from, to },
      headers: this.getHeaders(),
    });
  }

  private getHeaders() {
    return new HttpHeaders({
      Authorization: `Bearer ${this.auth.token}`,
    });
  }
}
