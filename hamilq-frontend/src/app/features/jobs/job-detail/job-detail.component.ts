import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { JobService } from '../../../core/services/job.service';
import { ApplicationService } from '../../../core/services/application.service';
import { AuthService } from '../../../core/services/auth.service';
import { Job } from '../../../core/models/job.model';

@Component({
  selector: 'app-job-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page-enter" style="max-width:900px; margin:0 auto; padding:2rem;">

      <!-- Back -->
      <a routerLink="/jobs" class="back-link mb-4 d-inline-flex align-items-center gap-2">
        <i class="bi bi-arrow-left"></i> Back to Jobs
      </a>

      <!-- Loading -->
      <div *ngIf="loading" class="text-center py-5">
        <div class="hq-spinner mx-auto"></div>
      </div>

      <ng-container *ngIf="!loading && job">

        <!-- Job header card -->
        <div class="hq-card mb-3">
          <div class="d-flex align-items-start justify-content-between mb-3">
            <div class="job-icon-lg">
              <i class="bi bi-briefcase-fill"></i>
            </div>
            <span class="hq-badge" [ngClass]="job.active ? 'badge-active' : 'badge-closed'">
              {{ job.active ? 'Now Hiring' : 'Closed' }}
            </span>
          </div>
          <h1 style="font-size:1.75rem; margin-bottom:8px;">{{ job.title }}</h1>
          <div class="d-flex flex-wrap gap-3 text-muted-hq" style="font-size:13px;">
            <span><i class="bi bi-geo-alt-fill me-1"></i>{{ job.location }}</span>
            <span><i class="bi bi-person-fill me-1"></i>{{ job.postedByName }}</span>
            <span><i class="bi bi-calendar3 me-1"></i>Posted {{ job.postedAt | date:'MMMM d, y' }}</span>
          </div>
        </div>

        <div class="row g-3">
          <!-- Left: description + skills -->
          <div class="col-md-8">
            <div class="hq-card mb-3">
              <h5 class="section-title">About this role</h5>
              <p style="font-size:14px; line-height:1.8; color:var(--hq-text); white-space:pre-line;">{{ job.description }}</p>
            </div>

            <div class="hq-card">
              <h5 class="section-title">Required Skills</h5>
              <div class="d-flex flex-wrap gap-2 mt-2">
                <span class="skill-tag" *ngFor="let skill of getSkills(job.requiredSkills)">
                  <i class="bi bi-check-circle-fill me-1" style="color:var(--hq-green)"></i>
                  {{ skill }}
                </span>
              </div>
            </div>
          </div>

          <!-- Right: apply card -->
          <div class="col-md-4">
            <div class="hq-card apply-card" *ngIf="isCandidate">
              <h5 class="section-title mb-3">Apply Now</h5>

              <div *ngIf="!applied && job.active">
                <p class="text-muted-hq" style="font-size:13px; margin-bottom:16px;">
                  Upload your resume (PDF) to apply. Our AI will score your match instantly.
                </p>

                <!-- File drop zone -->
                <div class="drop-zone"
                  [class.has-file]="selectedFile"
                  [class.drag-over]="isDragOver"
                  (click)="fileInput.click()"
                  (dragover)="onDragOver($event)"
                  (dragleave)="isDragOver=false"
                  (drop)="onDrop($event)">
                  <input #fileInput type="file" accept=".pdf,.doc,.docx" style="display:none" (change)="onFileSelect($event)">
                  <ng-container *ngIf="!selectedFile">
                    <i class="bi bi-cloud-upload fs-3 d-block mb-2" style="color:var(--hq-accent)"></i>
                    <div style="font-size:13px; font-weight:500;">Drop your resume here</div>
                    <div class="text-muted-hq" style="font-size:12px; margin-top:4px;">or click to browse</div>
                    <div class="text-muted-hq" style="font-size:11px; margin-top:8px;">PDF, DOC, DOCX</div>
                  </ng-container>
                  <ng-container *ngIf="selectedFile">
                    <i class="bi bi-file-earmark-check fs-3 d-block mb-2 text-green"></i>
                    <div style="font-size:13px; font-weight:600; color:var(--hq-green);">{{ selectedFile.name }}</div>
                    <div class="text-muted-hq" style="font-size:11px; margin-top:4px;">
                      {{ (selectedFile.size / 1024).toFixed(0) }} KB · Click to change
                    </div>
                  </ng-container>
                </div>

                <div class="alert alert-danger mt-3 py-2" *ngIf="applyError" style="font-size:13px;">{{ applyError }}</div>

                <button
                  class="btn-hq btn-hq-primary w-100 mt-3"
                  [disabled]="!selectedFile || applying"
                  (click)="apply()">
                  <span *ngIf="applying" class="spinner-border spinner-border-sm me-2"></span>
                  {{ applying ? 'Submitting...' : 'Submit Application' }}
                </button>
              </div>

              <!-- Success state -->
              <div *ngIf="applied" class="text-center py-3">
                <i class="bi bi-check-circle-fill fs-1 text-green d-block mb-3"></i>
                <h6 style="font-family:'Syne',sans-serif; font-weight:700;">Application Submitted!</h6>
                <p class="text-muted-hq" style="font-size:13px; margin-bottom:16px;">
                  Our AI has scored your resume. Check your results below.
                </p>
                <a routerLink="/my-applications" class="btn-hq btn-hq-outline w-100">
                  View My Applications
                </a>
              </div>

              <!-- Closed -->
              <div *ngIf="!job.active" class="text-center py-2">
                <i class="bi bi-lock-fill fs-3 text-muted-hq d-block mb-2"></i>
                <p class="text-muted-hq" style="font-size:13px;">This job is no longer accepting applications.</p>
              </div>
            </div>

            <!-- HR/Admin view -->
            <div class="hq-card" *ngIf="!isCandidate">
              <h5 class="section-title mb-3">Actions</h5>
              <a [routerLink]="['/hr/jobs', job.id, 'applicants']" class="btn-hq btn-hq-primary w-100 mb-2 d-block text-center" *ngIf="isHrOrAdmin">
                <i class="bi bi-people me-1"></i> View Applicants
              </a>
              <button class="btn-hq btn-hq-ghost w-100" *ngIf="isHrOrAdmin && job.active" (click)="closeJobAction()">
                <i class="bi bi-lock me-1"></i> Close Job
              </button>
            </div>
          </div>
        </div>

      </ng-container>

    </div>
  `,
  styles: [`
    .back-link { color:var(--hq-muted); text-decoration:none; font-size:14px; transition:color 0.15s; }
    .back-link:hover { color:var(--hq-text); }

    .job-icon-lg {
      width:56px; height:56px; border-radius:14px;
      background:rgba(108,99,255,0.12); border:1px solid rgba(108,99,255,0.25);
      display:flex; align-items:center; justify-content:center;
      font-size:24px; color:var(--hq-accent);
    }
    .section-title {
      font-family:'Syne',sans-serif; font-weight:700;
      font-size:14px; text-transform:uppercase;
      letter-spacing:0.05em; color:var(--hq-muted);
      margin-bottom:12px;
    }
    .skill-tag {
      font-size:13px; font-weight:500; padding:5px 12px;
      background:var(--hq-surface); border:1px solid var(--hq-border);
      border-radius:8px; color:var(--hq-text);
      display:inline-flex; align-items:center;
    }
    .drop-zone {
      border:2px dashed var(--hq-border); border-radius:10px;
      padding:24px 16px; text-align:center; cursor:pointer;
      transition:all 0.18s;
    }
    .drop-zone:hover, .drop-zone.drag-over {
      border-color:var(--hq-accent);
      background:rgba(108,99,255,0.05);
    }
    .drop-zone.has-file { border-color:var(--hq-green); background:rgba(34,197,94,0.04); }
    .apply-card { position:sticky; top:80px; }
  `]
})
export class JobDetailComponent implements OnInit {
  job: Job | null = null;
  loading = true;
  selectedFile: File | null = null;
  applying = false;
  applied = false;
  applyError = '';
  isDragOver = false;

  isCandidate = this.auth.isCandidate();
  isHrOrAdmin = this.auth.isHr() || this.auth.isAdmin();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private jobService: JobService,
    private appService: ApplicationService,
    public auth: AuthService
  ) {}

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.jobService.getJobById(id).subscribe({
      next: j => { this.job = j; this.loading = false; },
      error: () => { this.loading = false; this.router.navigate(['/jobs']); }
    });
  }

  getSkills(s: string): string[] {
    return s.split(',').map(x => x.trim()).filter(Boolean);
  }

  onFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) this.selectedFile = input.files[0];
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = true;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = false;
    const file = event.dataTransfer?.files[0];
    if (file) this.selectedFile = file;
  }

  apply() {
    if (!this.selectedFile || !this.job) return;
    this.applying = true;
    this.applyError = '';

    this.appService.apply(this.job.id, this.selectedFile).subscribe({
      next: () => { this.applying = false; this.applied = true; },
      error: (e) => {
        this.applyError = e.error?.message || 'Failed to submit application';
        this.applying = false;
      }
    });
  }

  closeJobAction() {
    if (!this.job || !confirm('Close this job? No new applications will be accepted.')) return;
    this.jobService.closeJob(this.job.id).subscribe({
      next: () => this.router.navigate(['/hr'])
    });
  }
}
