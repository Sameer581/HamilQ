import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApplicationService } from '../../../core/services/application.service';
import { Application } from '../../../core/models/application.model';

@Component({
  selector: 'app-my-applications',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page-enter" style="max-width:1100px; margin:0 auto; padding:2rem;">

      <div class="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h1 style="font-size:1.8rem; margin-bottom:4px;">My Applications</h1>
          <p class="text-muted-hq" style="font-size:14px;">
            {{ apps.length }} application{{ apps.length !== 1 ? 's' : '' }} submitted
          </p>
        </div>
        <a routerLink="/jobs" class="btn-hq btn-hq-primary">
          <i class="bi bi-search me-1"></i> Browse More Jobs
        </a>
      </div>

      <!-- Summary stats -->
      <div class="row g-3 mb-4" *ngIf="apps.length > 0">
        <div class="col-6 col-md-3">
          <div class="stat-card"><div class="stat-value">{{ apps.length }}</div><div class="stat-label">Total</div></div>
        </div>
        <div class="col-6 col-md-3">
          <div class="stat-card"><div class="stat-value text-green">{{ count('SHORTLISTED') }}</div><div class="stat-label">Shortlisted</div></div>
        </div>
        <div class="col-6 col-md-3">
          <div class="stat-card"><div class="stat-value" style="color:var(--hq-amber)">{{ count('HIRED') }}</div><div class="stat-label">Hired</div></div>
        </div>
        <div class="col-6 col-md-3">
          <div class="stat-card"><div class="stat-value" style="color:var(--hq-red)">{{ count('REJECTED') }}</div><div class="stat-label">Rejected</div></div>
        </div>
      </div>

      <!-- Loading -->
      <div *ngIf="loading" class="text-center py-5">
        <div class="hq-spinner mx-auto"></div>
        <p class="text-muted-hq mt-3" style="font-size:13px;">Loading your applications...</p>
      </div>

      <!-- Empty -->
      <div *ngIf="!loading && apps.length === 0" class="empty-state">
        <i class="bi bi-file-earmark-person"></i>
        <p>You haven't applied to any jobs yet.</p>
        <a routerLink="/jobs" class="btn-hq btn-hq-primary">Explore Jobs</a>
      </div>

      <!-- Applications list -->
      <div class="d-flex flex-column gap-3" *ngIf="!loading && apps.length > 0">
        <div class="hq-card app-card" *ngFor="let app of apps">
          <div class="row align-items-center g-3">

            <!-- Job info -->
            <div class="col-md-4">
              <div style="font-family:'Syne',sans-serif; font-weight:700; font-size:15px; margin-bottom:4px;">
                {{ app.jobTitle }}
              </div>
              <div class="text-muted-hq" style="font-size:12px;">
                <i class="bi bi-calendar3 me-1"></i>
                Applied {{ app.appliedAt | date:'MMM d, y' }}
              </div>
            </div>

            <!-- AI Score -->
            <div class="col-md-3">
              <div class="score-label">AI Match Score</div>
              <ng-container *ngIf="app.score; else noScore">
                <div class="d-flex align-items-center gap-2">
                  <div class="score-number" [ngClass]="getScoreColor(app.score.matchScore)">
                    {{ app.score.matchScore }}%
                  </div>
                </div>
                <div class="score-bar mt-1">
                  <div class="score-fill" [style.width.%]="app.score.matchScore"></div>
                </div>
                <div style="font-size:11px; color:var(--hq-muted); margin-top:4px;">
                  <span class="text-green me-2" *ngIf="app.score.matchedSkills">
                    <i class="bi bi-check2 me-1"></i>{{ app.score.matchedSkills | slice:0:30 }}
                  </span>
                </div>
              </ng-container>
              <ng-template #noScore>
                <span class="text-muted-hq" style="font-size:12px;">
                  <i class="bi bi-hourglass-split me-1"></i>Pending score
                </span>
              </ng-template>
            </div>

            <!-- Missing skills -->
            <div class="col-md-3" *ngIf="app.score?.missingSkills">
              <div class="score-label">Skills to Improve</div>
              <div class="d-flex flex-wrap gap-1 mt-1">
                <span class="missing-chip" *ngFor="let skill of getMissing(app.score!.missingSkills).slice(0,3)">
                  {{ skill }}
                </span>
              </div>
            </div>

            <!-- Status -->
            <div class="col-md-2 text-md-end">
              <span class="hq-badge"
                [ngClass]="{
                  'badge-applied': app.status==='APPLIED',
                  'badge-shortlisted': app.status==='SHORTLISTED',
                  'badge-rejected': app.status==='REJECTED',
                  'badge-hired': app.status==='HIRED'
                }">
                <i class="bi me-1"
                  [ngClass]="{
                    'bi-hourglass-split': app.status==='APPLIED',
                    'bi-star-fill': app.status==='SHORTLISTED',
                    'bi-x-circle': app.status==='REJECTED',
                    'bi-trophy-fill': app.status==='HIRED'
                  }"></i>
                {{ app.status }}
              </span>
            </div>

          </div>
        </div>
      </div>

    </div>
  `,
  styles: [`
    .app-card { transition: border-color 0.18s; }
    .score-label {
      font-family:'Syne',sans-serif; font-size:10px; font-weight:700;
      text-transform:uppercase; letter-spacing:0.07em; color:var(--hq-muted);
      margin-bottom:4px;
    }
    .score-number {
      font-family:'Syne',sans-serif; font-weight:800; font-size:1.25rem;
    }
    .score-high { color:var(--hq-green); }
    .score-mid  { color:var(--hq-amber); }
    .score-low  { color:var(--hq-red); }

    .missing-chip {
      font-size:10px; padding:2px 8px; border-radius:99px;
      background:rgba(239,68,68,0.08); color:var(--hq-red);
      border:1px solid rgba(239,68,68,0.2);
    }
    .empty-state {
      text-align:center; padding:4rem 2rem;
      background:var(--hq-card); border:1px dashed var(--hq-border);
      border-radius:var(--hq-radius); color:var(--hq-muted);
    }
    .empty-state i { font-size:3rem; margin-bottom:1rem; display:block; }
    .empty-state p { margin-bottom:1rem; }
  `]
})
export class MyApplicationsComponent implements OnInit {
  apps: Application[] = [];
  loading = true;

  constructor(private appService: ApplicationService) {}

  ngOnInit() {
    this.appService.getMyApplications().subscribe({
      next: a => { this.apps = a; this.loading = false; },
      error: () => this.loading = false
    });
  }

  count(status: string) { return this.apps.filter(a => a.status === status).length; }

  getScoreColor(score: number): string {
    if (score >= 70) return 'score-high';
    if (score >= 40) return 'score-mid';
    return 'score-low';
  }

  getMissing(s: string): string[] {
    return s.split(',').map(x => x.trim()).filter(Boolean);
  }
}
