import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-box page-enter">
        <div class="mb-4">
          <div class="brand-mark mb-3">
            <span class="brand-dot-lg"></span>
          </div>
          <h2 style="font-size:1.75rem; margin-bottom:4px;">Welcome back</h2>
          <p class="text-muted-hq" style="font-size:14px;">Sign in to your HamilQ account</p>
        </div>

        <div class="alert alert-danger" *ngIf="error">{{ error }}</div>

        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="mb-3">
            <label class="hq-label">Email</label>
            <input class="hq-input" type="email" formControlName="email" placeholder="you@example.com">
            <div class="form-error" *ngIf="f['email'].touched && f['email'].errors?.['required']">Email is required</div>
            <div class="form-error" *ngIf="f['email'].touched && f['email'].errors?.['email']">Invalid email</div>
          </div>

          <div class="mb-4">
            <label class="hq-label">Password</label>
            <input class="hq-input" type="password" formControlName="password" placeholder="••••••••">
            <div class="form-error" *ngIf="f['password'].touched && f['password'].errors?.['required']">Password is required</div>
          </div>

          <button class="btn-hq btn-hq-primary w-100" type="submit" [disabled]="loading">
            <span *ngIf="loading" class="spinner-border spinner-border-sm me-2"></span>
            {{ loading ? 'Signing in...' : 'Sign in' }}
          </button>
        </form>

        <hr class="hq-divider">
        <p class="text-center text-muted-hq" style="font-size:13px;">
          Don't have an account?
          <a routerLink="/register" class="text-accent" style="text-decoration:none; font-weight:600;">Register</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .brand-mark { display:flex; }
    .brand-dot-lg {
      width:40px; height:40px; border-radius:12px;
      background: linear-gradient(135deg, var(--hq-accent), #8b5cf6);
      box-shadow: 0 8px 24px rgba(108,99,255,0.4);
      display:flex; align-items:center; justify-content:center;
    }
    .brand-dot-lg::after {
      content:'H';
      font-family:'Syne',sans-serif;
      font-weight:800; font-size:18px; color:#fff;
    }
  `]
})
export class LoginComponent {
  form: FormGroup;
  loading = false;
  error = '';

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  get f() { return this.form.controls; }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true; this.error = '';

    this.auth.login(this.form.value).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (e) => { this.error = e.error?.message || 'Invalid credentials'; this.loading = false; }
    });
  }
}
