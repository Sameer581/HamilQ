import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <nav class="hq-nav" *ngIf="auth.isLoggedIn()">
      <div class="hq-nav-inner">
        <!-- Brand -->
        <a routerLink="/dashboard" class="hq-brand">
          <span class="brand-dot"></span>
          HamilQ
        </a>

        <!-- Nav links -->
        <div class="hq-nav-links">
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-lnk">
            <i class="bi bi-grid-1x2"></i> Dashboard
          </a>
          <a routerLink="/jobs" routerLinkActive="active" class="nav-lnk">
            <i class="bi bi-briefcase"></i> Jobs
          </a>
          <a *ngIf="auth.isCandidate()" routerLink="/my-applications" routerLinkActive="active" class="nav-lnk">
            <i class="bi bi-file-earmark-person"></i> My Applications
          </a>
          <a *ngIf="auth.isHr() || auth.isAdmin()" routerLink="/hr" routerLinkActive="active" class="nav-lnk">
            <i class="bi bi-people"></i> HR Panel
          </a>
          <a *ngIf="auth.isHr() || auth.isAdmin()" routerLink="/jobs/new" routerLinkActive="active" class="nav-lnk">
            <i class="bi bi-plus-circle"></i> Post Job
          </a>
          <a *ngIf="auth.isAdmin()" routerLink="/admin" routerLinkActive="active" class="nav-lnk">
            <i class="bi bi-shield-check"></i> Admin
          </a>
        </div>

        <!-- User info + logout -->
        <div class="hq-nav-right">
          <div class="user-pill">
            <span class="user-avatar">{{ initial }}</span>
            <span class="user-name">{{ user?.fullName }}</span>
            <span class="role-badge">{{ roleLabel }}</span>
          </div>
          <button class="btn-logout" (click)="logout()">
            <i class="bi bi-box-arrow-right"></i>
          </button>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .hq-nav {
      height: 64px;
      background: rgba(17,17,24,0.95);
      border-bottom: 1px solid var(--hq-border);
      backdrop-filter: blur(12px);
      position: sticky;
      top: 0;
      z-index: 100;
    }
    .hq-nav-inner {
      max-width: 1280px;
      margin: 0 auto;
      padding: 0 2rem;
      height: 100%;
      display: flex;
      align-items: center;
      gap: 2rem;
    }
    .hq-brand {
      font-family: 'Syne', sans-serif;
      font-weight: 800;
      font-size: 1.25rem;
      color: var(--hq-white);
      text-decoration: none;
      display: flex;
      align-items: center;
      gap: 8px;
      letter-spacing: -0.02em;
      flex-shrink: 0;
    }
    .brand-dot {
      width: 8px; height: 8px;
      border-radius: 50%;
      background: var(--hq-accent);
      box-shadow: 0 0 10px var(--hq-accent);
    }
    .hq-nav-links {
      display: flex;
      align-items: center;
      gap: 4px;
      flex: 1;
    }
    .nav-lnk {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: 8px;
      color: var(--hq-muted);
      text-decoration: none;
      font-size: 13.5px;
      font-weight: 500;
      transition: all 0.15s;
      white-space: nowrap;
    }
    .nav-lnk:hover, .nav-lnk.active {
      color: var(--hq-white);
      background: var(--hq-surface);
    }
    .nav-lnk.active {
      color: var(--hq-accent);
    }
    .hq-nav-right {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;
    }
    .user-pill {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 4px 12px 4px 4px;
      background: var(--hq-surface);
      border: 1px solid var(--hq-border);
      border-radius: 99px;
    }
    .user-avatar {
      width: 28px; height: 28px;
      border-radius: 50%;
      background: var(--hq-accent);
      color: #fff;
      font-family: 'Syne', sans-serif;
      font-weight: 700;
      font-size: 13px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .user-name {
      font-size: 13px;
      font-weight: 500;
      color: var(--hq-text);
    }
    .role-badge {
      font-family: 'Syne', sans-serif;
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--hq-accent);
      padding: 2px 7px;
      background: rgba(108,99,255,0.12);
      border-radius: 99px;
    }
    .btn-logout {
      width: 34px; height: 34px;
      border-radius: 8px;
      border: 1px solid var(--hq-border);
      background: transparent;
      color: var(--hq-muted);
      display: flex; align-items: center; justify-content: center;
      cursor: pointer;
      transition: all 0.15s;
      font-size: 15px;
    }
    .btn-logout:hover {
      border-color: var(--hq-red);
      color: var(--hq-red);
      background: rgba(239,68,68,0.08);
    }
  `]
})
export class NavbarComponent {
  constructor(public auth: AuthService, private router: Router) {}

  get user() { return this.auth.getCurrentUser(); }
  get initial() { return this.user?.fullName?.charAt(0).toUpperCase() ?? 'U'; }
  get roleLabel() {
    const r = this.auth.getRole();
    if (r === 'ROLE_ADMIN') return 'Admin';
    if (r === 'ROLE_HR') return 'HR';
    return 'Candidate';
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
