import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { JobService } from '../../../core/services/job.service';
import { Job } from '../../../core/models/job.model';

@Component({
  selector: 'app-hr-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page-enter" style="max-width:1280px; margin:0 auto; padding:2rem;">

      <!-- Header -->
      <div class="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h1 style="font-size:1.8rem; margin-bottom:4px;">HR Panel</h1>
          <p class="text-muted-hq" style="font-size:14px;">Manage your job postings and review applicants</p>
        </div>
        <a routerLink="/jobs/new" class="btn-hq btn-hq-primary">
          <i class="bi bi-plus-lg me-1"></i> Post New Job
        </a>
      </div>

      <!-- Stats -->
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-3">
          <div class="stat-card"><div class="stat-value">{{ jobs.length }}</div><div class="stat-label">Total Postings</div></div>
        </div>
        <div class="col-6 col-md-3">
          <div class="stat-card">
            <div class="stat-value text-green">{{ activeCount }}</div>
            <div class="stat-label">Active</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="stat-card">
            <div class="stat-value" style="color:var(--hq-muted)">{{ closedCount }}</div>
            <div class="stat-label">Closed</div>
          </div>
        </div>
      </div>

      <!-- Loading -->
      <div *ngIf="loading" class="text-center py-5">
        <div class="hq-spinner mx-auto"></div>
        <p class="text-muted-hq mt-3" style="font-size:13px;">Loading your job postings...</p>
      </div>

      <!-- Empty -->
      <div *ngIf="!loading && jobs.length === 0" class="empty-state">
        <i class="bi bi-briefcase-fill"></i>
        <p>You haven't posted any jobs yet.</p>
        <a routerLink="/jobs/new" class="btn-hq btn-hq-primary">Post Your First Job</a>
      </div>

      <!-- Jobs table -->
      <div class="hq-card p-0 overflow-hidden" *ngIf="!loading && jobs.length > 0">
        <table class="hq-table">
          <thead>
            <tr>
              <th>Job Title</th>
              <th>Location</th>
              <th>Posted</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let job of jobs">
              <td>
                <div style="font-weight:600; font-family:'Syne',sans-serif;">{{ job.title }}</div>
                <div class="text-muted-hq" style="font-size:11px; margin-top:2px;">
                  {{ getSkillCount(job.requiredSkills) }} required skills
                </div>
              </td>
              <td>
                <span class="text-muted-hq" style="font-size:13px;">
                  <i class="bi bi-geo-alt me-1"></i>{{ job.location }}
                </span>
              </td>
              <td class="text-muted-hq" style="font-size:13px;">
                {{ job.postedAt | date:'MMM d, y' }}
              </td>
              <td>
                <span class="hq-badge" [ngClass]="job.active ? 'badge-active' : 'badge-closed'">
                  {{ job.active ? 'Active' : 'Closed' }}
                </span>
              </td>
              <td>
                <div class="d-flex gap-2">
                  <a [routerLink]="['/hr/jobs', job.id, 'applicants']"
                    class="btn-hq btn-hq-primary"
                    style="font-size:12px; padding:6px 12px;">
                    <i class="bi bi-people me-1"></i> Applicants
                  </a>
                  <a [routerLink]="['/jobs', job.id]"
                    class="btn-hq btn-hq-ghost"
                    style="font-size:12px; padding:6px 12px;">
                    <i class="bi bi-eye me-1"></i> View
                  </a>
                  <button *ngIf="job.active"
                    class="btn-hq btn-hq-ghost"
                    style="font-size:12px; padding:6px 12px; color:var(--hq-red); border-color:rgba(239,68,68,0.3);"
                    (click)="closeJob(job)">
                    <i class="bi bi-lock"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

    </div>
  `,
  styles: [`
    .empty-state {
      text-align:center; padding:4rem 2rem;
      background:var(--hq-card); border:1px dashed var(--hq-border);
      border-radius:var(--hq-radius); color:var(--hq-muted);
    }
    .empty-state i { font-size:3rem; margin-bottom:1rem; display:block; }
    .empty-state p { margin-bottom:1rem; }
  `]
})
export class HrDashboardComponent implements OnInit {
  jobs: Job[] = [];
  loading = true;

  get activeCount() { return this.jobs.filter(j => j.active).length; }
  get closedCount() { return this.jobs.filter(j => !j.active).length; }

  constructor(private jobService: JobService) {}

  ngOnInit() {
    this.jobService.getMyPostings().subscribe({
      next: j => { this.jobs = j; this.loading = false; },
      error: () => this.loading = false
    });
  }

  getSkillCount(skills: string): number {
    return skills.split(',').filter(Boolean).length;
  }

  closeJob(job: Job) {
    if (!confirm(`Close "${job.title}"? No new applications will be accepted.`)) return;
    this.jobService.closeJob(job.id).subscribe(() => {
      job.active = false;
    });
  }
}
