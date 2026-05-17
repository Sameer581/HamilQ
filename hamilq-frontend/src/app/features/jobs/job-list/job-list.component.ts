import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { JobService } from '../../../core/services/job.service';
import { AuthService } from '../../../core/services/auth.service';
import { Job } from '../../../core/models/job.model';

@Component({
  selector: 'app-job-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="page-enter" style="max-width:1280px; margin:0 auto; padding:2rem;">

      <!-- Header -->
      <div class="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h1 style="font-size:1.8rem; margin-bottom:4px;">Job Board</h1>
          <p class="text-muted-hq" style="font-size:14px;">
            {{ filtered.length }} active position{{ filtered.length !== 1 ? 's' : '' }} available
          </p>
        </div>
        <a *ngIf="canPost" routerLink="/jobs/new" class="btn-hq btn-hq-primary">
          <i class="bi bi-plus-lg me-1"></i> Post Job
        </a>
      </div>

      <!-- Search bar -->
      <div class="search-bar mb-4">
        <i class="bi bi-search search-icon"></i>
        <input
          class="hq-input search-input"
          [(ngModel)]="keyword"
          (ngModelChange)="onSearch()"
          placeholder="Search by job title..."
        />
        <button *ngIf="keyword" class="clear-btn" (click)="clearSearch()">
          <i class="bi bi-x-lg"></i>
        </button>
      </div>

      <!-- Loading -->
      <div *ngIf="loading" class="text-center py-5">
        <div class="hq-spinner mx-auto"></div>
        <p class="text-muted-hq mt-3" style="font-size:13px;">Loading jobs...</p>
      </div>

      <!-- Empty -->
      <div *ngIf="!loading && filtered.length === 0" class="empty-state">
        <i class="bi bi-briefcase-fill"></i>
        <p>{{ keyword ? 'No jobs match your search.' : 'No active jobs right now.' }}</p>
        <button *ngIf="keyword" class="btn-hq btn-hq-ghost" (click)="clearSearch()">Clear Search</button>
      </div>

      <!-- Job grid -->
      <div class="row g-3" *ngIf="!loading && filtered.length > 0">
        <div class="col-md-6 col-lg-4" *ngFor="let job of filtered">
          <div class="hq-card job-card h-100">

            <!-- Top row -->
            <div class="d-flex justify-content-between align-items-start mb-3">
              <div class="job-icon">
                <i class="bi bi-briefcase"></i>
              </div>
              <span class="hq-badge badge-active">Hiring</span>
            </div>

            <!-- Title -->
            <h5 style="font-family:'Syne',sans-serif; font-weight:700; margin-bottom:6px; line-height:1.3;">
              {{ job.title }}
            </h5>

            <!-- Meta -->
            <div class="job-meta mb-3">
              <span><i class="bi bi-geo-alt-fill"></i> {{ job.location }}</span>
              <span><i class="bi bi-person-fill"></i> {{ job.postedByName }}</span>
              <span><i class="bi bi-clock"></i> {{ job.postedAt | date:'MMM d, y' }}</span>
            </div>

            <!-- Description preview -->
            <p class="text-muted-hq" style="font-size:13px; line-height:1.5; margin-bottom:12px; flex:1;">
              {{ job.description | slice:0:100 }}{{ job.description.length > 100 ? '...' : '' }}
            </p>

            <!-- Skills -->
            <div class="skills-row mb-3">
              <span class="skill-chip" *ngFor="let skill of getSkills(job.requiredSkills).slice(0,3)">
                {{ skill }}
              </span>
              <span class="skill-chip more" *ngIf="getSkills(job.requiredSkills).length > 3">
                +{{ getSkills(job.requiredSkills).length - 3 }}
              </span>
            </div>

            <!-- Actions -->
            <div class="d-flex gap-2 mt-auto">
              <a [routerLink]="['/jobs', job.id]" class="btn-hq btn-hq-primary flex-fill text-center" style="font-size:13px; padding:8px;">
                View & Apply
              </a>
            </div>

          </div>
        </div>
      </div>

    </div>
  `,
  styles: [`
    .search-bar {
      position:relative;
      display:flex; align-items:center;
    }
    .search-icon {
      position:absolute; left:14px;
      color:var(--hq-muted); font-size:15px; pointer-events:none;
    }
    .search-input { padding-left:40px; padding-right:36px; }
    .clear-btn {
      position:absolute; right:12px;
      background:none; border:none;
      color:var(--hq-muted); cursor:pointer; font-size:13px;
      transition:color 0.15s;
    }
    .clear-btn:hover { color:var(--hq-text); }

    .job-card {
      display:flex; flex-direction:column;
      transition:transform 0.18s, border-color 0.18s, box-shadow 0.18s;
    }
    .job-card:hover { transform:translateY(-4px); }

    .job-icon {
      width:44px; height:44px;
      background:rgba(108,99,255,0.12);
      border:1px solid rgba(108,99,255,0.25);
      border-radius:10px;
      display:flex; align-items:center; justify-content:center;
      font-size:18px; color:var(--hq-accent);
    }

    .job-meta {
      display:flex; flex-direction:column; gap:4px;
      font-size:12px; color:var(--hq-muted);
    }
    .job-meta span { display:flex; align-items:center; gap:5px; }
    .job-meta i { font-size:11px; }

    .skills-row { display:flex; flex-wrap:wrap; gap:5px; }
    .skill-chip {
      font-size:11px; font-weight:500;
      padding:3px 9px; border-radius:99px;
      background:var(--hq-surface); color:var(--hq-muted);
      border:1px solid var(--hq-border);
    }
    .skill-chip.more { color:var(--hq-accent); border-color:rgba(108,99,255,0.3); background:rgba(108,99,255,0.08); }

    .empty-state {
      text-align:center; padding:4rem 2rem;
      background:var(--hq-card); border:1px dashed var(--hq-border);
      border-radius:var(--hq-radius); color:var(--hq-muted);
    }
    .empty-state i { font-size:3rem; margin-bottom:1rem; display:block; }
    .empty-state p { margin-bottom:1rem; }
  `]
})
export class JobListComponent implements OnInit {
  jobs: Job[] = [];
  filtered: Job[] = [];
  keyword = '';
  loading = true;
  canPost = this.auth.isHr() || this.auth.isAdmin();

  constructor(private jobService: JobService, private auth: AuthService) {}

  ngOnInit() {
    this.jobService.getAllJobs().subscribe({
      next: jobs => { this.jobs = jobs; this.filtered = jobs; this.loading = false; },
      error: () => this.loading = false
    });
  }

  onSearch() {
    if (!this.keyword.trim()) { this.filtered = this.jobs; return; }
    this.jobService.searchJobs(this.keyword).subscribe(j => this.filtered = j);
  }

  clearSearch() { this.keyword = ''; this.filtered = this.jobs; }

  getSkills(skills: string): string[] {
    return skills.split(',').map(s => s.trim()).filter(Boolean);
  }
}
