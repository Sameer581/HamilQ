import { Routes } from '@angular/router';
import { authGuard, guestGuard, hrGuard, adminGuard } from './core/guards/auth.guard';
import { LoginComponent } from './features/auth/login/login.component';
import { registerLocaleData } from '@angular/common';
import { RegisterComponent } from './features/auth/register/register.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { JobListComponent } from './features/jobs/job-list/job-list.component';
import { JobCreateComponent } from './features/jobs/job-create/job-create.component';
import { ApplicantListComponent } from './features/hr/applicant-list/applicant-list.component';
import { MyApplicationsComponent } from './features/applications/my-applications/my-applications.component';
import { HrDashboardComponent } from './features/hr/hr-dashboard/hr-dashboard.component';
import { AdminDashboardComponent } from './features/admin/admin-dashboard/admin-dashboard.component';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },

  {
    path: 'login',
    component: LoginComponent,
    canActivate: [guestGuard]
  },
  {
    path: 'register',
    component: RegisterComponent,
    canActivate: [guestGuard],
  },

  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [authGuard]
  },

  // Jobs
  {
    path: 'jobs',
    component: JobListComponent,
    canActivate: [authGuard]
  },
  {
    path: 'jobs/new',
    component:JobCreateComponent,
    canActivate: [authGuard, hrGuard]
  },
  {
    path: 'jobs/:id',
    component: JobListComponent,
    canActivate: [authGuard]
  },

  // Applications
  {
    path: 'my-applications',
    component: MyApplicationsComponent,
    canActivate: [authGuard]
  },

  // HR
  {
    path: 'hr',
    component: HrDashboardComponent,
    canActivate: [authGuard, hrGuard]
  },
  {
    path: 'hr/jobs/:jobId/applicants',
    component: ApplicantListComponent,
    canActivate: [authGuard, hrGuard]
  },

  // Admin
  {
    path: 'admin',
    component: AdminDashboardComponent,
    canActivate: [authGuard, adminGuard]
  },

  { path: '**', redirectTo: '/dashboard' }
];
