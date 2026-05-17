import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-box page-enter">
        <div class="mb-4">
          <h2 style="font-size:1.75rem; margin-bottom:4px;">Create account</h2>
          <p class="text-muted-hq" style="font-size:14px;">Join HamilQ — AI-powered recruitment</p>
        </div>

        <div class="alert alert-danger" *ngIf="error">{{ error }}</div>

        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="mb-3">
            <label class="hq-label">Full Name</label>
            <input class="hq-input" formControlName="fullName" placeholder="Your full name">
            <div class="form-error" *ngIf="f['fullName'].touched && f['fullName'].errors?.['required']">Name is required</div>
          </div>

          <div class="mb-3">
            <label class="hq-label">Email</label>
            <input class="hq-input" type="email" formControlName="email" placeholder="you@example.com">
            <div class="form-error" *ngIf="f['email'].touched && f['email'].errors?.['required']">Email is required</div>
            <div class="form-error" *ngIf="f['email'].touched && f['email'].errors?.['email']">Invalid email</div>
          </div>

          <div class="mb-3">
            <label class="hq-label">Password</label>
            <input class="hq-input" type="password" formControlName="password" placeholder="Min 6 characters">
            <div class="form-error" *ngIf="f['password'].touched && f['password'].errors?.['minlength']">Min 6 characters</div>
          </div>

          <div class="mb-4">
            <label class="hq-label">I am a</label>
            <div class="role-grid">
              <label class="role-opt" [class.selected]="f['role'].value === 'ROLE_CANDIDATE'">
                <input type="radio" formControlName="role" value="ROLE_CANDIDATE">
                <i class="bi bi-person-badge"></i>
                <span>Candidate</span>
              </label>
              <label class="role-opt" [class.selected]="f['role'].value === 'ROLE_HR'">
                <input type="radio" formControlName="role" value="ROLE_HR">
                <i class="bi bi-people"></i>
                <span>HR Manager</span>
              </label>
              <label class="role-opt" [class.selected]="f['role'].value === 'ROLE_ADMIN'">
                <input type="radio" formControlName="role" value="ROLE_ADMIN">
                <i class="bi bi-shield-check"></i>
                <span>Admin</span>
              </label>
            </div>
            <div class="form-error" *ngIf="f['role'].touched && f['role'].errors?.['required']">Select a role</div>
          </div>

          <button class="btn-hq btn-hq-primary w-100" type="submit" [disabled]="loading">
            <span *ngIf="loading" class="spinner-border spinner-border-sm me-2"></span>
            {{ loading ? 'Creating account...' : 'Create account' }}
          </button>
        </form>

        <hr class="hq-divider">
        <p class="text-center text-muted-hq" style="font-size:13px;">
          Already have an account?
          <a routerLink="/login" class="text-accent" style="text-decoration:none; font-weight:600;">Sign in</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .role-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; }
    .role-opt {
      display:flex; flex-direction:column; align-items:center; gap:6px;
      padding:12px 8px;
      border:1px solid var(--hq-border);
      border-radius:8px; cursor:pointer;
      font-size:12px; font-weight:500; color:var(--hq-muted);
      transition:all 0.15s;
      text-align:center;
    }
    .role-opt input { display:none; }
    .role-opt i { font-size:18px; }
    .role-opt:hover { border-color:var(--hq-accent); color:var(--hq-text); }
    .role-opt.selected { border-color:var(--hq-accent); color:var(--hq-accent); background:rgba(108,99,255,0.08); }
  `]
})
export class RegisterComponent {
  form: FormGroup;
  loading = false;
  error = '';

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      role: ['ROLE_CANDIDATE', Validators.required]
    });
  }

  get f() { return this.form.controls; }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true; this.error = '';

    this.auth.register(this.form.value).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (e) => { this.error = e.error?.message || 'Registration failed'; this.loading = false; }
    });
  }
}
