import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Job, JobPostRequest } from '../models/job.model';
import { ApiResponse } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class JobService {
  private apiUrl = `${environment.apiUrl}/jobs`;

  constructor(private http: HttpClient) {}

  getAllJobs(): Observable<Job[]> {
    return this.http.get<ApiResponse<Job[]>>(this.apiUrl).pipe(map(r => r.data));
  }

  getJobById(id: number): Observable<Job> {
    return this.http.get<ApiResponse<Job>>(`${this.apiUrl}/${id}`).pipe(map(r => r.data));
  }

  searchJobs(keyword: string): Observable<Job[]> {
    const params = new HttpParams().set('keyword', keyword);
    return this.http.get<ApiResponse<Job[]>>(`${this.apiUrl}/search`, { params }).pipe(map(r => r.data));
  }

  createJob(payload: JobPostRequest): Observable<Job> {
    return this.http.post<ApiResponse<Job>>(this.apiUrl, payload).pipe(map(r => r.data));
  }

  updateJob(id: number, payload: JobPostRequest): Observable<Job> {
    return this.http.put<ApiResponse<Job>>(`${this.apiUrl}/${id}`, payload).pipe(map(r => r.data));
  }

  closeJob(id: number): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`).pipe(map(() => undefined));
  }

  getMyPostings(): Observable<Job[]> {
    return this.http.get<ApiResponse<Job[]>>(`${this.apiUrl}/my-postings`).pipe(map(r => r.data));
  }
}
