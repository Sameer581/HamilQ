import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApplicationService } from '../../../core/services/application.service';
import { JobService } from '../../../core/services/job.service';
import { Application, ApplicationStatus } from '../../../core/models/application.model';
import { Job } from '../../../core/models/job.model';

@Component({
  selector: 'app-applicant-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="page-enter" style="max-width:1280px; margin:0 auto; padding:2rem;">

      <a routerLink="/hr" class="back-link mb-4 d-inline-flex align-items-center gap-2">
        <i class="bi bi-arrow-left"></i> Back to HR Panel
      </a>

      <!-- Job header -->
      <div class="hq-card mb-4" *ngIf="job">
        <div class="d-flex align-items-start justify-content-between">
          <div>
            <h1 style="font-size:1.5rem; margin-bottom:6px;">{{ job.title }}</h1>
            <div class="text-muted-hq" style="font-size:13px;">
              <i class="bi bi-geo-alt me-1"></i>{{ job.location }}
              <span class="mx-2">·</span>
              <span class="hq-badge" [ngClass]="job.active ? 'badge-active' : 'badge-closed'" style="font-size:10px;">
                {{ job.active ? 'Active' : 'Closed' }}
              </span>
            </div>
            <div class="d-flex flex-wrap gap-1 mt-2">
              <span class="skill-tag-sm" *ngFor="let s of getSkills(job.requiredSkills)">{{ s }}</span>
            </div>
          </div>
          <div class="text-end">
            <div style="font-family:'Syne',sans-serif; font-size:2rem; font-weight:800;">{{ apps.length }}</div>
            <div class="text-muted-hq" style="font-size:12px; text-transform:uppercase; letter-spacing:0.06em;">Applicants</div>
          </div>
        </div>
      </div>

      <!-- Toolbar -->
      <div class="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
        <div class="d-flex gap-2 align-items-center">
          <!-- View toggle -->
          <div class="view-toggle">
            <button [class.active]="view==='ranked'" (click)="switchView('ranked')">
              <i class="bi bi-sort-down-alt me-1"></i>AI Ranked
            </button>
            <button [class.active]="view==='all'" (click)="switchView('all')">
              <i class="bi bi-list me-1"></i>All
            </button>
          </div>
          <!-- Filter -->
          <select class="hq-input" style="width:auto; padding:6px 12px; font-size:13px;" [(ngModel)]="statusFilter">
            <option value="">All Statuses</option>
            <option value="APPLIED">Applied</option>
            <option value="SHORTLISTED">Shortlisted</option>
            <option value="REJECTED">Rejected</option>
            <option value="HIRED">Hired</option>
          </select>
        </div>

        <!-- Shortlist action -->
        <div class="d-flex gap-2 align-items-center">
          <span class="text-muted-hq" style="font-size:13px;">Auto-shortlist top</span>
          <input type="number" class="hq-input" [(ngModel)]="topN" min="1" max="20"
            style="width:64px; padding:6px 10px; text-align:center; font-size:13px;">
          <button class="btn-hq btn-hq-primary" (click)="autoShortlist()" [disabled]="shortlisting"
            style="font-size:13px; padding:8px 16px; white-space:nowrap;">
            <span *ngIf="shortlisting" class="spinner-border spinner-border-sm me-1"></span>
            <i *ngIf="!shortlisting" class="bi bi-stars me-1"></i>
            {{ shortlisting ? 'Shortlisting...' : 'AI Shortlist' }}
          </button>
        </div>
      </div>

      <!-- Success toast -->
      <div class="alert alert-success mb-3" *ngIf="toastMsg" style="font-size:13px;">
        <i class="bi bi-check-circle-fill me-2"></i>{{ toastMsg }}
      </div>

      <!-- Loading -->
      <div *ngIf="loading" class="text-center py-5">
        <div class="hq-spinner mx-auto"></div>
        <p class="text-muted-hq mt-3" style="font-size:13px;">Loading applicants...</p>
      </div>

      <!-- Empty -->
      <div *ngIf="!loading && filtered.length === 0" class="empty-state">
        <i class="bi bi-person-x"></i>
        <p>{{ statusFilter ? 'No applicants with this status.' : 'No applications received yet.' }}</p>
      </div>

      <!-- Applicant cards -->
      <div class="d-flex flex-column gap-3" *ngIf="!loading && filtered.length > 0">
        <div class="hq-card applicant-card" *ngFor="let app of filtered; let i = index">
          <div class="row align-items-center g-3">

            <!-- Rank badge + name -->
            <div class="col-md-3">
              <div class="d-flex align-items-center gap-3">
                <div class="rank-badge" [ngClass]="{'gold': i===0, 'silver': i===1, 'bronze': i===2}">
                  {{ i + 1 }}
                </div>
                <div>
                  <div style="font-family:'Syne',sans-serif; font-weight:700; font-size:14px;">
                    {{ app.candidateName }}
                  </div>
                  <div class="text-muted-hq" style="font-size:12px;">{{ app.candidateEmail }}</div>
                </div>
              </div>
            </div>

            <!-- AI Score -->
            <div class="col-md-3">
              <ng-container *ngIf="app.score; else noScore">
                <div class="d-flex align-items-baseline gap-2 mb-1">
                  <span class="score-big" [ngClass]="getScoreColor(app.score.matchScore)">
                    {{ app.score.matchScore }}%
                  </span>
                  <span class="text-muted-hq" style="font-size:11px;">match</span>
                </div>
                <div class="score-bar">
                  <div class="score-fill" [style.width.%]="app.score.matchScore"></div>
                </div>
                <div class="d-flex gap-2 mt-2 flex-wrap">
                  <span *ngFor="let s of getSkillList(app.score.matchedSkills).slice(0,2)"
                    class="micro-chip matched">{{ s }}</span>
                  <span *ngFor="let s of getSkillList(app.score.missingSkills).slice(0,2)"
                    class="micro-chip missing">{{ s }}</span>
                </div>
              </ng-container>
              <ng-template #noScore>
                <button class="btn-hq btn-hq-ghost" style="font-size:12px; padding:5px 10px;"
                  (click)="scoreApp(app)">
                  <i class="bi bi-stars me-1"></i>Score Now
                </button>
              </ng-template>
            </div>

            <!-- Applied date -->
            <div class="col-md-2 text-muted-hq" style="font-size:13px;">
              <i class="bi bi-calendar3 me-1"></i>
              {{ app.appliedAt | date:'MMM d, y' }}
            </div>

            <!-- Status + update -->
            <div class="col-md-4">
              <div class="d-flex align-items-center gap-2 flex-wrap">
                <span class="hq-badge"
                  [ngClass]="{
                    'badge-applied': app.status==='APPLIED',
                    'badge-shortlisted': app.status==='SHORTLISTED',
                    'badge-rejected': app.status==='REJECTED',
                    'badge-hired': app.status==='HIRED'
                  }">{{ app.status }}</span>

                <div class="d-flex gap-1">
                  <button *ngIf="app.status !== 'SHORTLISTED'"
                    class="action-btn shortlist-btn" title="Shortlist"
                    (click)="updateStatus(app, 'SHORTLISTED')">
                    <i class="bi bi-star-fill"></i>
                  </button>
                  <button *ngIf="app.status !== 'HIRED'"
                    class="action-btn hire-btn" title="Mark Hired"
                    (click)="updateStatus(app, 'HIRED')">
                    <i class="bi bi-trophy-fill"></i>
                  </button>
                  <button *ngIf="app.status !== 'REJECTED'"
                    class="action-btn reject-btn" title="Reject"
                    (click)="updateStatus(app, 'REJECTED')">
                    <i class="bi bi-x-lg"></i>
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

    </div>
  `,
  styles: [`
    .back-link { color:var(--hq-muted); text-decoration:none; font-size:14px; transition:color 0.15s; }
    .back-link:hover { color:var(--hq-text); }

    .skill-tag-sm {
      font-size:11px; padding:2px 8px; border-radius:99px;
      background:var(--hq-surface); color:var(--hq-muted);
      border:1px solid var(--hq-border);
    }

    .view-toggle {
      display:flex; background:var(--hq-surface);
      border:1px solid var(--hq-border); border-radius:8px; overflow:hidden;
    }
    .view-toggle button {
      padding:6px 14px; font-size:13px; font-weight:500;
      background:none; border:none; color:var(--hq-muted); cursor:pointer;
      transition:all 0.15s;
    }
    .view-toggle button.active { background:var(--hq-accent); color:#fff; }

    .applicant-card { transition: border-color 0.18s; }
    .applicant-card:hover { border-color: rgba(108,99,255,0.4); }

    .rank-badge {
      width:34px; height:34px; border-radius:50%;
      background:var(--hq-surface); border:1px solid var(--hq-border);
      display:flex; align-items:center; justify-content:center;
      font-family:'Syne',sans-serif; font-weight:800; font-size:13px;
      color:var(--hq-muted); flex-shrink:0;
    }
    .rank-badge.gold   { background:rgba(245,158,11,0.15); border-color:rgba(245,158,11,0.4); color:var(--hq-amber); }
    .rank-badge.silver { background:rgba(148,163,184,0.12); border-color:rgba(148,163,184,0.3); color:#94a3b8; }
    .rank-badge.bronze { background:rgba(180,120,80,0.12); border-color:rgba(180,120,80,0.3); color:#b47850; }

    .score-big { font-family:'Syne',sans-serif; font-weight:800; font-size:1.25rem; }
    .score-high { color:var(--hq-green); }
    .score-mid  { color:var(--hq-amber); }
    .score-low  { color:var(--hq-red); }

    .micro-chip {
      font-size:10px; padding:2px 7px; border-radius:99px; font-weight:500;
    }
    .micro-chip.matched { background:rgba(34,197,94,0.1); color:var(--hq-green); border:1px solid rgba(34,197,94,0.2); }
    .micro-chip.missing { background:rgba(239,68,68,0.08); color:var(--hq-red); border:1px solid rgba(239,68,68,0.2); }

    .action-btn {
      width:30px; height:30px; border-radius:6px; border:1px solid var(--hq-border);
      background:transparent; cursor:pointer; font-size:12px;
      display:flex; align-items:center; justify-content:center;
      transition:all 0.15s; color:var(--hq-muted);
    }
    .shortlist-btn:hover { border-color:var(--hq-amber); color:var(--hq-amber); background:rgba(245,158,11,0.1); }
    .hire-btn:hover { border-color:var(--hq-green); color:var(--hq-green); background:rgba(34,197,94,0.1); }
    .reject-btn:hover { border-color:var(--hq-red); color:var(--hq-red); background:rgba(239,68,68,0.1); }

    .empty-state {
      text-align:center; padding:4rem 2rem;
      background:var(--hq-card); border:1px dashed var(--hq-border);
      border-radius:var(--hq-radius); color:var(--hq-muted);
    }
    .empty-state i { font-size:3rem; margin-bottom:1rem; display:block; }
    .empty-state p { margin-bottom:0; }
  `]
})
export class ApplicantListComponent implements OnInit {
  job: Job | null = null;
  apps: Application[] = [];
  loading = true;
  view: 'ranked' | 'all' = 'ranked';
  statusFilter = '';
  topN = 5;
  shortlisting = false;
  toastMsg = '';
  jobId!: number;

  get filtered(): Application[] {
    return this.apps.filter(a => !this.statusFilter || a.status === this.statusFilter);
  }

  constructor(private route: ActivatedRoute, private appService: ApplicationService, private jobService: JobService) {}

  ngOnInit() {
    this.jobId = Number(this.route.snapshot.paramMap.get('jobId'));
    this.jobService.getJobById(this.jobId).subscribe(j => this.job = j);
    this.loadRanked();
  }

  loadRanked() {
    this.loading = true;
    this.appService.getRankedApplications(this.jobId).subscribe({
      next: a => { this.apps = a; this.loading = false; },
      error: () => this.loading = false
    });
  }

  loadAll() {
    this.loading = true;
    this.appService.getApplicationsForJob(this.jobId).subscribe({
      next: a => { this.apps = a; this.loading = false; },
      error: () => this.loading = false
    });
  }

  switchView(v: 'ranked' | 'all') {
    this.view = v;
    v === 'ranked' ? this.loadRanked() : this.loadAll();
  }

  autoShortlist() {
    this.shortlisting = true;
    this.appService.autoShortlist(this.jobId, this.topN).subscribe({
      next: shortlisted => {
        this.shortlisting = false;
        this.toastMsg = `Top ${shortlisted.length} candidates shortlisted successfully!`;
        this.loadRanked();
        setTimeout(() => this.toastMsg = '', 4000);
      },
      error: () => this.shortlisting = false
    });
  }

  updateStatus(app: Application, status: ApplicationStatus) {
    this.appService.updateStatus(app.id, status).subscribe(updated => {
      app.status = updated.status;
      this.toastMsg = `${app.candidateName} marked as ${status}`;
      setTimeout(() => this.toastMsg = '', 3000);
    });
  }

  scoreApp(app: Application) {
    this.appService.scoreApplication(app.id).subscribe(score => {
      app.score = score;
    });
  }

  getSkills(s: string): string[] { return s.split(',').map(x => x.trim()).filter(Boolean); }
  getSkillList(s: string): string[] { return s ? s.split(',').map(x => x.trim()).filter(Boolean) : []; }
  getScoreColor(score: number) { return score >= 70 ? 'score-high' : score >= 40 ? 'score-mid' : 'score-low'; }
}
