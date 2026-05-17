import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminService, Analytics } from '../../../core/services/admin.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page-enter" style="max-width:1280px; margin:0 auto; padding:2rem;">

      <div class="mb-4">
        <div class="d-flex align-items-center gap-2 mb-1">
          <i class="bi bi-shield-check text-accent" style="font-size:1.5rem;"></i>
          <h1 style="font-size:1.8rem; margin:0;">Admin Dashboard</h1>
        </div>
        <p class="text-muted-hq" style="font-size:14px;">Platform-wide overview and user management</p>
      </div>

      <!-- Analytics -->
      <div class="row g-3 mb-5" *ngIf="analytics">
        <div class="col-6 col-md-3">
          <div class="stat-card">
            <div class="stat-icon"><i class="bi bi-people-fill"></i></div>
            <div class="stat-value">{{ analytics.totalUsers }}</div>
            <div class="stat-label">Total Users</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="stat-card">
            <div class="stat-icon"><i class="bi bi-briefcase-fill"></i></div>
            <div class="stat-value">{{ analytics.totalJobs }}</div>
            <div class="stat-label">Total Jobs</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="stat-card">
            <div class="stat-icon text-green"><i class="bi bi-check-circle-fill"></i></div>
            <div class="stat-value text-green">{{ analytics.activeJobs }}</div>
            <div class="stat-label">Active Jobs</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="stat-card">
            <div class="stat-icon"><i class="bi bi-file-earmark-person-fill"></i></div>
            <div class="stat-value">{{ analytics.totalApplications }}</div>
            <div class="stat-label">Applications</div>
          </div>
        </div>
      </div>

      <!-- Quick actions -->
      <h5 class="section-header mb-3">Quick Actions</h5>
      <div class="row g-3 mb-5">
        <div class="col-md-4">
          <a routerLink="/jobs" class="hq-card action-card d-block text-decoration-none">
            <i class="bi bi-briefcase text-accent fs-3 mb-2 d-block"></i>
            <div style="font-family:'Syne',sans-serif; font-weight:700; margin-bottom:4px;">All Jobs</div>
            <div class="text-muted-hq" style="font-size:13px;">View and manage all job listings</div>
          </a>
        </div>
        <div class="col-md-4">
          <a routerLink="/hr" class="hq-card action-card d-block text-decoration-none">
            <i class="bi bi-people text-accent fs-3 mb-2 d-block"></i>
            <div style="font-family:'Syne',sans-serif; font-weight:700; margin-bottom:4px;">HR Panel</div>
            <div class="text-muted-hq" style="font-size:13px;">Manage job postings and applicants</div>
          </a>
        </div>
        <div class="col-md-4">
          <a routerLink="/jobs/new" class="hq-card action-card d-block text-decoration-none">
            <i class="bi bi-plus-circle text-accent fs-3 mb-2 d-block"></i>
            <div style="font-family:'Syne',sans-serif; font-weight:700; margin-bottom:4px;">Post Job</div>
            <div class="text-muted-hq" style="font-size:13px;">Create a new job posting</div>
          </a>
        </div>
      </div>

      <!-- User table -->
      <div class="d-flex align-items-center justify-content-between mb-3">
        <h5 class="section-header mb-0">Registered Users</h5>
        <span class="text-muted-hq" style="font-size:13px;">{{ users.length }} total</span>
      </div>

      <div *ngIf="loadingUsers" class="text-center py-4">
        <div class="hq-spinner mx-auto"></div>
      </div>

      <div class="hq-card p-0 overflow-hidden" *ngIf="!loadingUsers && users.length > 0">
        <table class="hq-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let u of users; let i = index">
              <td class="text-muted-hq" style="font-size:12px;">{{ i + 1 }}</td>
              <td>
                <div class="d-flex align-items-center gap-2">
                  <div class="user-avatar-sm">{{ u.fullName?.charAt(0).toUpperCase() }}</div>
                  <span style="font-weight:500;">{{ u.fullName }}</span>
                </div>
              </td>
              <td class="text-muted-hq" style="font-size:13px;">{{ u.email }}</td>
              <td>
                <span class="hq-badge"
                  [ngClass]="{
                    'badge-applied': u.role === 'ROLE_ADMIN',
                    'badge-shortlisted': u.role === 'ROLE_HR',
                    'badge-hired': u.role === 'ROLE_CANDIDATE'
                  }">
                  {{ getRoleLabel(u.role) }}
                </span>
              </td>
              <td class="text-muted-hq" style="font-size:13px;">
                {{ u.createdAt | date:'MMM d, y' }}
              </td>
              <td>
                <button class="action-del-btn" (click)="deleteUser(u, i)" title="Delete user">
                  <i class="bi bi-trash3"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div *ngIf="toastMsg" class="alert alert-success mt-3" style="font-size:13px;">
        <i class="bi bi-check-circle-fill me-2"></i>{{ toastMsg }}
      </div>

    </div>
  `,
  styles: [`
    .stat-icon { font-size:1.25rem; color:var(--hq-accent); margin-bottom:8px; }

    .section-header {
      font-family:'Syne',sans-serif; font-weight:700;
      font-size:14px; text-transform:uppercase;
      letter-spacing:0.05em; color:var(--hq-muted);
    }

    .action-card { transition: transform 0.18s; }
    .action-card:hover { transform: translateY(-3px); }

    .user-avatar-sm {
      width:28px; height:28px; border-radius:50%;
      background:rgba(108,99,255,0.15);
      color:var(--hq-accent); font-family:'Syne',sans-serif;
      font-weight:700; font-size:12px;
      display:flex; align-items:center; justify-content:center;
      flex-shrink:0;
    }

    .action-del-btn {
      width:30px; height:30px; border-radius:6px;
      border:1px solid var(--hq-border); background:transparent;
      color:var(--hq-muted); cursor:pointer; font-size:13px;
      display:flex; align-items:center; justify-content:center;
      transition:all 0.15s;
    }
    .action-del-btn:hover {
      border-color:var(--hq-red); color:var(--hq-red);
      background:rgba(239,68,68,0.08);
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  analytics: Analytics | null = null;
  users: any[] = [];
  loadingUsers = true;
  toastMsg = '';

  constructor(private adminService: AdminService) {}

  ngOnInit() {
    this.adminService.getAnalytics().subscribe(a => this.analytics = a);
    this.adminService.getAllUsers().subscribe({
      next: u => { this.users = u; this.loadingUsers = false; },
      error: () => this.loadingUsers = false
    });
  }

  getRoleLabel(role: string): string {
    if (role === 'ROLE_ADMIN') return 'Admin';
    if (role === 'ROLE_HR') return 'HR';
    return 'Candidate';
  }

  deleteUser(user: any, index: number) {
    if (!confirm(`Delete user "${user.fullName}"? This cannot be undone.`)) return;
    this.adminService.deleteUser(user.id).subscribe(() => {
      this.users.splice(index, 1);
      this.toastMsg = `User "${user.fullName}" deleted.`;
      setTimeout(() => this.toastMsg = '', 3000);
    });
  }
}
