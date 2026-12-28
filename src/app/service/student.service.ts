import { Injectable } from '@angular/core';
import { API_ENDPOINTS } from '../config/api-endpoints';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from '../core/services/auth.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class StudentService {
  private apiUrl = API_ENDPOINTS;
  constructor(
    private http: HttpClient,
    private auth: AuthService,
  ) {}

  getStudents(page: number = 1, perPage: number = 10, search: string = ''): Observable<any> {
    const params = new URLSearchParams({
      page: page.toString(),
      per_page: perPage.toString(),
      search: search,
    });
    return this.http.get<any>(
      `${this.apiUrl.students.index}?${params.toString()}`,
      { headers: this.getHeaders() },
    );
  }

  getStudent(studentId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl.students.index}/${studentId}`, {
      headers: this.getHeaders(),
    });
  }

  createStudent(data: any): Observable<any> {
    return this.http.post<any>(this.apiUrl.students.index, data, {
      headers: this.getHeaders(),
    });
  }

  getNextMatricula(
    careerId: number,
    data: { name: string; first_lastname: string; second_lastname?: string },
  ): Observable<any> {
    return this.http.get<any>(this.apiUrl.students.nextMatricula, {
      params: {
        career_id: careerId.toString(),
        name: data.name || '',
        first_lastname: data.first_lastname || '',
        second_lastname: data.second_lastname || '',
      },
      headers: this.getHeaders(),
    });
  }

  createStudentFromUser(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl.students.index}/from-user`, data, {
      headers: this.getHeaders(),
    });
  }

  updateStudent(id: number, data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl.students.index}/${id}`, data, {
      headers: this.getHeaders(),
    });
  }

  addCareer(data: any): Observable<any> {
    return this.http.post<any>(this.apiUrl.studentCareers.store, data, {
      headers: this.getHeaders(),
    });
  }

  withdrawCareer(studentId: number, careerId: number): Observable<any> {
    return this.http.post<any>(this.apiUrl.studentCareers.withdraw(studentId, careerId), {}, {
      headers: this.getHeaders(),
    });
  }

  previewReinstateCareer(studentId: number, careerId: number, maxSubjects: number = 6): Observable<any> {
    return this.http.post<any>(this.apiUrl.studentCareers.previewReinstate(studentId, careerId), { max_subjects: maxSubjects }, {
      headers: this.getHeaders(),
    });
  }

  reinstateCareer(studentId: number, careerId: number, payload: { max_subjects?: number; selections?: Record<number, string> } = {}): Observable<any> {
    return this.http.post<any>(this.apiUrl.studentCareers.reinstate(studentId, careerId), payload, {
      headers: this.getHeaders(),
    });
  }

  updateStudentParallel(studentId: number, data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl.students.index}/${studentId}/parallel`, data, {
      headers: this.getHeaders(),
    });
  }

  assignStudentParallel(studentId: number, data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl.students.index}/${studentId}/parallel`, data, {
      headers: this.getHeaders(),
    });
  }

  toggleStatus(studentId: number): Observable<any> {
    return this.http.put<any>(`${this.apiUrl.students.index}/${studentId}/toggle-status`, {}, {
      headers: this.getHeaders(),
    });
  }

  advanceLevel(studentId: number, data: any): Observable<any> {
    return this.http.post<any>(this.apiUrl.students.advanceLevel(studentId), data, {
      headers: this.getHeaders(),
    });
  }

  previewAdvanceLevel(studentId: number, careerId: number): Observable<any> {
    return this.http.post<any>(this.apiUrl.students.advancePreview(studentId), { career_id: careerId }, {
      headers: this.getHeaders(),
    });
  }

  graduate(studentId: number, careerId: number): Observable<any> {
    return this.http.post<any>(this.apiUrl.students.graduate(studentId), { career_id: careerId }, {
      headers: this.getHeaders(),
    });
  }

  getCareerSubjects(studentId: number, careerId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl.students.careerSubjects(studentId)}?career_id=${careerId}`, {
      headers: this.getHeaders(),
    });
  }

  getStudentGradesDetail(studentId: number, careerId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl.students.gradesDetail(studentId)}?career_id=${careerId}`, {
      headers: this.getHeaders(),
    });
  }

  assignSubjects(studentId: number, careerId: number, subjects: {subject_id: number, status: string}[]): Observable<any> {
    return this.http.put<any>(this.apiUrl.students.assignSubjects(studentId), { career_id: careerId, subjects }, {
      headers: this.getHeaders(),
    });
  }

  exportAcademicHistory(studentId: number, careerId?: number): Observable<Blob> {
    let url = this.apiUrl.students.academicHistoryExport(studentId);
    if (careerId) {
      url += `?career_id=${careerId}`;
    }
    return this.http.get(url, {
      headers: this.getHeaders(),
      responseType: 'blob',
    });
  }

  getWorkshopEnrollments(studentId: number): Observable<any> {
    return this.http.get(this.apiUrl.students.workshopEnrollments(studentId), {
      headers: this.getHeaders(),
    });
  }

  getStudentByUserId(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl.students.index}?search=&per_page=1`, {
      headers: this.getHeaders(),
    });
  }

  private getHeaders() {
    return new HttpHeaders({
      Authorization: `Bearer ${this.auth.token}`,
    });
  }
}
