import { Injectable } from '@angular/core';
import { API_ENDPOINTS } from '../config/api-endpoints';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from '../core/services/auth.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ParallelService {
  private apiUrl = API_ENDPOINTS;

  constructor(
    private http: HttpClient,
    private auth: AuthService,
  ) {}
  getParallelsByCourse(courseId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl.parallels.index}?courseId=${courseId}`, {
      headers: this.getHeaders(),
    });
  }

  createParallel(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl.parallels.index}`, data, {
      headers: this.getHeaders(),
    });
  }

  updateParallel(id: number, data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl.parallels.index}/${id}`, data, {
      headers: this.getHeaders(),
    });
  }

  deleteParallel(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl.parallels.index}/${id}`, {
      headers: this.getHeaders(),
    });
  }

  toggleStatus(id:number): Observable<any>{
    return this.http.put<any>(`${this.apiUrl.parallels.index}/${id}/toggle-status`,{}, {
      headers: this.getHeaders(),
    });
  }

  getParallelsForCareerForNewStudent(id:number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl.parallels.index}/${id}/first-course`, {
      headers: this.getHeaders(),
    });
  }

  getParallelsForCareerAtLevel(id: number, level: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl.parallels.index}/${id}/first-course?level=${level}`, {
      headers: this.getHeaders(),
    });
  }

  getStudentsByParallel(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl.parallels.studentsByParallel(id)}`, {
      headers: this.getHeaders(),
    });
  }

  previewParallelAdvance(id: number, maxSubjects?: number | null): Observable<any> {
    const payload: any = {};
    if (maxSubjects !== null && maxSubjects !== undefined) payload.max_subjects = maxSubjects;
    return this.http.post<any>(`${this.apiUrl.parallels.previewAdvance(id)}`, payload, {
      headers: this.getHeaders(),
    });
  }

  advanceParallelLevel(id: number, destParallelId: number | null, maxSubjects: number = 6, selections: any = null): Observable<any> {
    const payload: any = { max_subjects: maxSubjects };
    if (destParallelId !== null && destParallelId !== undefined) payload.parallel_id = destParallelId;
    if (selections) payload.selections = selections;
    return this.http.post<any>(`${this.apiUrl.parallels.advanceLevel(id)}`, payload, {
      headers: this.getHeaders(),
    });
  }

  autoAdvanceParallel(id: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl.parallels.autoAdvance(id)}`, {}, {
      headers: this.getHeaders(),
    });
  }
  private getHeaders() {
    return new HttpHeaders({
      Authorization: `Bearer ${this.auth.token}`,
    });
  }
}
