import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Application, ApplicationStatus, Score } from '../models/application.model';
import { ApiResponse } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class ApplicationService {
  private apiUrl = `${environment.apiUrl}/applications`;

  constructor(private http: HttpClient) {}

  apply(jobId: number, resume: File): Observable<Application> {
    const form = new FormData();
    form.append('resume', resume);
    return this.http.post<ApiResponse<Application>>(`${this.apiUrl}/apply/${jobId}`, form).pipe(map(r => r.data));
  }

  getMyApplications(): Observable<Application[]> {
    return this.http.get<ApiResponse<Application[]>>(`${this.apiUrl}/my`).pipe(map(r => r.data));
  }

  getApplicationsForJob(jobId: number): Observable<Application[]> {
    return this.http.get<ApiResponse<Application[]>>(`${this.apiUrl}/job/${jobId}`).pipe(map(r => r.data));
  }

  getRankedApplications(jobId: number): Observable<Application[]> {
    return this.http.get<ApiResponse<Application[]>>(`${this.apiUrl}/job/${jobId}/ranked`).pipe(map(r => r.data));
  }

  updateStatus(appId: number, status: ApplicationStatus): Observable<Application> {
    const params = new HttpParams().set('status', status);
    return this.http.patch<ApiResponse<Application>>(`${this.apiUrl}/${appId}/status`, null, { params }).pipe(map(r => r.data));
  }

  autoShortlist(jobId: number, topN: number): Observable<Application[]> {
    const params = new HttpParams().set('topN', topN.toString());
    return this.http.post<ApiResponse<Application[]>>(`${this.apiUrl}/job/${jobId}/shortlist`, null, { params }).pipe(map(r => r.data));
  }

  scoreApplication(appId: number): Observable<Score> {
    return this.http.post<ApiResponse<Score>>(`${this.apiUrl}/${appId}/score`, null).pipe(map(r => r.data));
  }
}
