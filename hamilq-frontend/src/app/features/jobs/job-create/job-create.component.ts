import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { JobService } from '../../../core/services/job.service';

@Component({
  selector: 'app-job-create',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  template: `
    <div class="page-enter" style="max-width:720px; margin:0 auto; padding:2rem;">

      <a routerLink="/hr" class="back-link mb-4 d-inline-flex align-items-center gap-2">
        <i class="bi bi-arrow-left"></i> Back to HR Panel
      </a>

      <div class="mb-4">
        <h1 style="font-size:1.8rem; margin-bottom:4px;">Post a New Job</h1>
        <p class="text-muted-hq" style="font-size:14px;">
          Fill in the details below. Our AI will use the description and required skills to rank candidates.
        </p>
      </div>

      <div class="hq-card">
        <div class="alert alert-success mb-4" *ngIf="success">
          <i class="bi bi-check-circle-fill me-2"></i>
          Job posted successfully! <a routerLink="/hr" class="text-green">Go to HR Panel →</a>
        </div>
        <div class="alert alert-danger mb-4" *ngIf="error">{{ error }}</div>

        <form [formGroup]="form" (ngSubmit)="submit()">

          <div class="mb-4">
            <label class="hq-label">Job Title *</label>
            <input class="hq-input" formControlName="title" placeholder="e.g. Senior Java Backend Developer">
            <div class="form-error" *ngIf="f['title'].touched && f['title'].errors?.['required']">Title is required</div>
          </div>

          <div class="row g-3 mb-4">
            <div class="col-md-6">
              <label class="hq-label">Location *</label>
              <input class="hq-input" formControlName="location" placeholder="e.g. Bangalore, Remote">
              <div class="form-error" *ngIf="f['location'].touched && f['location'].errors?.['required']">Location is required</div>
            </div>
          </div>

          <div class="mb-4">
            <label class="hq-label">Job Description *</label>
            <textarea class="hq-input" formControlName="description" rows="6"
              placeholder="Describe the role, responsibilities, and what makes this position exciting..."></textarea>
            <div style="font-size:11px; color:var(--hq-muted); margin-top:4px;">
              Tip: A detailed description helps the AI score candidates more accurately.
            </div>
            <div class="form-error" *ngIf="f['description'].touched && f['description'].errors?.['required']">Description is required</div>
          </div>

          <div class="mb-4">
            <label class="hq-label">Required Skills *</label>
            <input class="hq-input" formControlName="requiredSkills"
              placeholder="e.g. Java, Spring Boot, PostgreSQL, REST API, Angular">
            <div style="font-size:11px; color:var(--hq-muted); margin-top:4px;">
              Comma-separated. These are used directly by the AI to match candidates.
            </div>
            <div class="form-error" *ngIf="f['requiredSkills'].touched && f['requiredSkills'].errors?.['required']">Skills are required</div>

            <!-- Skill preview chips -->
            <div class="d-flex flex-wrap gap-2 mt-2" *ngIf="skillPreview.length > 0">
              <span class="skill-preview-chip" *ngFor="let s of skillPreview">{{ s }}</span>
            </div>
          </div>

          <!-- AI notice -->
          <div class="ai-notice mb-4">
            <i class="bi bi-stars"></i>
            <div>
              <div style="font-weight:600; font-size:13px;">AI Scoring Enabled</div>
              <div style="font-size:12px; color:var(--hq-muted); margin-top:2px;">
                When candidates apply, HamilQ AI will automatically score their resumes using semantic similarity against your job description and skills.
              </div>
            </div>
          </div>

          <div class="d-flex gap-3">
            <button class="btn-hq btn-hq-primary" type="submit" [disabled]="loading" style="min-width:140px;">
              <span *ngIf="loading" class="spinner-border spinner-border-sm me-2"></span>
              {{ loading ? 'Posting...' : 'Post Job' }}
            </button>
            <a routerLink="/hr" class="btn-hq btn-hq-ghost">Cancel</a>
          </div>

        </form>
      </div>
    </div>
  `,
  styles: [`
    .back-link { color:var(--hq-muted); text-decoration:none; font-size:14px; transition:color 0.15s; }
    .back-link:hover { color:var(--hq-text); }

    textarea.hq-input { resize:vertical; min-height:120px; }

    .skill-preview-chip {
      font-size:11px; padding:3px 10px; border-radius:99px;
      background:rgba(108,99,255,0.1); color:var(--hq-accent);
      border:1px solid rgba(108,99,255,0.25); font-weight:500;
    }

    .ai-notice {
      display:flex; gap:12px; align-items:flex-start;
      background:rgba(108,99,255,0.06); border:1px solid rgba(108,99,255,0.2);
      border-radius:10px; padding:14px 16px;
    }
    .ai-notice i { font-size:20px; color:var(--hq-accent); flex-shrink:0; margin-top:1px; }
  `]
})
export class JobCreateComponent {
  form: FormGroup;
  loading = false;
  success = false;
  error = '';

  constructor(private fb: FormBuilder, private jobService: JobService, private router: Router) {
    this.form = this.fb.group({
      title: ['', Validators.required],
      location: ['', Validators.required],
      description: ['', Validators.required],
      requiredSkills: ['', Validators.required]
    });
  }

  get f() { return this.form.controls; }

  get skillPreview(): string[] {
    const val = this.f['requiredSkills'].value as string;
    if (!val) return [];
    return val.split(',').map((s: string) => s.trim()).filter(Boolean);
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true; this.error = '';

    this.jobService.createJob(this.form.value).subscribe({
      next: () => { this.loading = false; this.success = true; },
      error: (e) => { this.error = e.error?.message || 'Failed to post job'; this.loading = false; }
    });
  }
}
