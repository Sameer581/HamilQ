import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { JobService } from '../../core/services/job.service';
import { ApplicationService } from '../../core/services/application.service';
import { AdminService, Analytics } from '../../core/services/admin.service';
import { Job } from '../../core/models/job.model';
import { Application } from '../../core/models/application.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page-enter" style="max-width:1280px; margin:0 auto; padding:2rem;">

      <!-- Header -->
      <div class="d-flex align-items-start justify-content-between mb-4">
        <div>
          <h1 style="font-size:1.8rem; margin-bottom:4px;">
            Good day, {{ (user?.fullName?.split(' ')) }} 👋
          </h1>
          <p class="text-muted-hq" style="font-size:14px;">
            Here's what's happening on HamilQ today
          </p>
        </div>
        <span class="hq-badge"
          [ngClass]="{'badge-applied': isAdmin, 'badge-shortlisted': isHr, 'badge-hired': isCandidate}">
          <i class="bi" [ngClass]="{'bi-shield-check': isAdmin, 'bi-people': isHr, 'bi-person-badge': isCandidate}"></i>
          {{ roleLabel }}
        </span>
      </div>

      <!-- ── ADMIN stats ── -->
      <ng-container *ngIf="isAdmin && analytics">
        <div class="row g-3 mb-4">
          <div class="col-6 col-md-3">
            <div class="stat-card">
              <div class="stat-value">{{ analytics.totalUsers }}</div>
              <div class="stat-label">Total Users</div>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="stat-card">
              <div class="stat-value">{{ analytics.totalJobs }}</div>
              <div class="stat-label">Total Jobs</div>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="stat-card" style="--before-color:#22c55e">
              <div class="stat-value text-green">{{ analytics.activeJobs }}</div>
              <div class="stat-label">Active Jobs</div>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="stat-card">
              <div class="stat-value">{{ analytics.totalApplications }}</div>
              <div class="stat-label">Applications</div>
            </div>
          </div>
        </div>
        <div class="row g-3">
          <div class="col-md-4">
            <a routerLink="/admin" class="hq-card d-block text-decoration-none action-card">
              <i class="bi bi-shield-check fs-3 text-accent mb-2 d-block"></i>
              <div style="font-family:'Syne',sans-serif; font-weight:600; margin-bottom:4px;">Admin Panel</div>
              <div class="text-muted-hq" style="font-size:13px;">Manage users, view full platform data</div>
            </a>
          </div>
          <div class="col-md-4">
            <a routerLink="/jobs" class="hq-card d-block text-decoration-none action-card">
              <i class="bi bi-briefcase fs-3 text-accent mb-2 d-block"></i>
              <div style="font-family:'Syne',sans-serif; font-weight:600; margin-bottom:4px;">All Jobs</div>
              <div class="text-muted-hq" style="font-size:13px;">Browse all active job listings</div>
            </a>
          </div>
          <div class="col-md-4">
            <a routerLink="/hr" class="hq-card d-block text-decoration-none action-card">
              <i class="bi bi-people fs-3 text-accent mb-2 d-block"></i>
              <div style="font-family:'Syne',sans-serif; font-weight:600; margin-bottom:4px;">HR Panel</div>
              <div class="text-muted-hq" style="font-size:13px;">Manage job postings and applicants</div>
            </a>
          </div>
        </div>
      </ng-container>

      <!-- ── HR stats ── -->
      <ng-container *ngIf="isHr">
        <div class="row g-3 mb-4">
          <div class="col-6 col-md-3">
            <div class="stat-card">
              <div class="stat-value">{{ hrJobs.length }}</div>
              <div class="stat-label">My Job Postings</div>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="stat-card">
              <div class="stat-value text-green">{{ activeJobCount }}</div>
              <div class="stat-label">Active Jobs</div>
            </div>
          </div>
        </div>

        <div class="d-flex align-items-center justify-content-between mb-3">
          <h5 style="font-family:'Syne',sans-serif; font-weight:700; margin:0;">My Job Postings</h5>
          <a routerLink="/jobs/new" class="btn-hq btn-hq-primary" style="font-size:13px; padding:8px 16px;">
            <i class="bi bi-plus-lg me-1"></i> Post New Job
          </a>
        </div>

        <div *ngIf="hrJobs.length === 0" class="empty-state">
          <i class="bi bi-briefcase-fill"></i>
          <p>No job postings yet. Post your first job!</p>
          <a routerLink="/jobs/new" class="btn-hq btn-hq-primary">Post a Job</a>
        </div>

        <div class="row g-3" *ngIf="hrJobs.length > 0">
          <div class="col-md-6" *ngFor="let job of hrJobs.slice(0,4)">
            <div class="hq-card job-mini-card">
              <div class="d-flex justify-content-between align-items-start mb-2">
                <h6 style="font-family:'Syne',sans-serif; font-weight:700; margin:0;">{{ job.title }}</h6>
                <span class="hq-badge" [ngClass]="job.active ? 'badge-active' : 'badge-closed'">
                  {{ job.active ? 'Active' : 'Closed' }}
                </span>
              </div>
              <p class="text-muted-hq" style="font-size:13px; margin-bottom:10px;">
                <i class="bi bi-geo-alt me-1"></i>{{ job.location }}
              </p>
              <div class="d-flex gap-2">
                <a [routerLink]="['/hr/jobs', job.id, 'applicants']" class="btn-hq btn-hq-outline" style="font-size:12px; padding:6px 12px;">
                  View Applicants
                </a>
                <a [routerLink]="['/jobs', job.id]" class="btn-hq btn-hq-ghost" style="font-size:12px; padding:6px 12px;">
                  Details
                </a>
              </div>
            </div>
          </div>
        </div>
      </ng-container>

      <!-- ── CANDIDATE stats ── -->
      <ng-container *ngIf="isCandidate">
        <div class="row g-3 mb-4">
          <div class="col-6 col-md-3">
            <div class="stat-card">
              <div class="stat-value">{{ myApps.length }}</div>
              <div class="stat-label">Applied</div>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="stat-card">
              <div class="stat-value text-green">{{ shortlistedCount }}</div>
              <div class="stat-label">Shortlisted</div>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="stat-card">
              <div class="stat-value" style="color:var(--hq-amber)">{{ hiredCount }}</div>
              <div class="stat-label">Hired</div>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="stat-card">
              <div class="stat-value" style="color:var(--hq-red)">{{ rejectedCount }}</div>
              <div class="stat-label">Rejected</div>
            </div>
          </div>
        </div>

        <!-- Recent applications -->
        <div class="d-flex align-items-center justify-content-between mb-3">
          <h5 style="font-family:'Syne',sans-serif; font-weight:700; margin:0;">Recent Applications</h5>
          <a routerLink="/my-applications" class="btn-hq btn-hq-ghost" style="font-size:12px; padding:6px 14px;">
            View All
          </a>
        </div>

        <div *ngIf="myApps.length === 0" class="empty-state">
          <i class="bi bi-file-earmark-person"></i>
          <p>You haven't applied for any jobs yet.</p>
          <a routerLink="/jobs" class="btn-hq btn-hq-primary">Browse Jobs</a>
        </div>

        <div class="hq-card p-0 overflow-hidden" *ngIf="myApps.length > 0">
          <table class="hq-table">
            <thead>
              <tr>
                <th>Job</th>
                <th>AI Score</th>
                <th>Status</th>
                <th>Applied</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let app of myApps.slice(0,5)">
                <td>
                  <div style="font-weight:500;">{{ app.jobTitle }}</div>
                </td>
                <td>
                  <ng-container *ngIf="app.score; else noScore">
                    <div style="font-family:'Syne',sans-serif; font-weight:700; color:var(--hq-accent)">
                      {{ app.score.matchScore }}%
                    </div>
                    <div class="score-bar" style="width:80px;">
                      <div class="score-fill" [style.width.%]="app.score.matchScore"></div>
                    </div>
                  </ng-container>
                  <ng-template #noScore><span class="text-muted-hq" style="font-size:12px;">Pending</span></ng-template>
                </td>
                <td>
                  <span class="hq-badge"
                    [ngClass]="{
                      'badge-applied': app.status==='APPLIED',
                      'badge-shortlisted': app.status==='SHORTLISTED',
                      'badge-rejected': app.status==='REJECTED',
                      'badge-hired': app.status==='HIRED'
                    }">{{ app.status }}</span>
                </td>
                <td class="text-muted-hq" style="font-size:12px;">{{ app.appliedAt | date:'MMM d' }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="mt-4">
          <h5 style="font-family:'Syne',sans-serif; font-weight:700; margin-bottom:1rem;">Latest Job Openings</h5>
          <div class="row g-3">
            <div class="col-md-6" *ngFor="let job of recentJobs.slice(0,4)">
              <div class="hq-card job-mini-card">
                <h6 style="font-family:'Syne',sans-serif; font-weight:700; margin-bottom:6px;">{{ job.title }}</h6>
                <p class="text-muted-hq" style="font-size:13px; margin-bottom:10px;">
                  <i class="bi bi-geo-alt me-1"></i>{{ job.location }}
                  <span class="mx-2">·</span>
                  <i class="bi bi-person me-1"></i>{{ job.postedByName }}
                </p>
                <a [routerLink]="['/jobs', job.id]" class="btn-hq btn-hq-outline" style="font-size:12px; padding:6px 14px;">
                  View & Apply
                </a>
              </div>
            </div>
          </div>
        </div>
      </ng-container>

    </div>
  `,
  styles: [`
    .action-card { transition: transform 0.18s; }
    .action-card:hover { transform: translateY(-3px); }
    .job-mini-card { transition: border-color 0.18s; }
    .empty-state {
      text-align:center; padding:3rem;
      background:var(--hq-card); border:1px dashed var(--hq-border);
      border-radius:var(--hq-radius); color:var(--hq-muted);
    }
    .empty-state i { font-size:2.5rem; margin-bottom:1rem; display:block; }
    .empty-state p { margin-bottom:1rem; }
  `]
})
export class DashboardComponent implements OnInit {
  user = this.auth.getCurrentUser();
  isAdmin = this.auth.isAdmin();
  isHr = this.auth.isHr();
  isCandidate = this.auth.isCandidate();

  analytics: Analytics | null = null;
  hrJobs: Job[] = [];
  myApps: Application[] = [];
  recentJobs: Job[] = [];

  get roleLabel() {
    if (this.isAdmin) return 'Admin';
    if (this.isHr) return 'HR Manager';
    return 'Candidate';
  }
  get activeJobCount() { return this.hrJobs.filter(j => j.active).length; }
  get shortlistedCount() { return this.myApps.filter(a => a.status === 'SHORTLISTED').length; }
  get hiredCount() { return this.myApps.filter(a => a.status === 'HIRED').length; }
  get rejectedCount() { return this.myApps.filter(a => a.status === 'REJECTED').length; }

  constructor(
    private auth: AuthService,
    private jobService: JobService,
    private appService: ApplicationService,
    private adminService: AdminService
  ) {}

  ngOnInit() {
    if (this.isAdmin) {
      this.adminService.getAnalytics().subscribe(a => this.analytics = a);
    }
    if (this.isHr) {
      this.jobService.getMyPostings().subscribe(j => this.hrJobs = j);
    }
    if (this.isCandidate) {
      this.appService.getMyApplications().subscribe(a => this.myApps = a);
      this.jobService.getAllJobs().subscribe(j => this.recentJobs = j);
    }
  }
}
