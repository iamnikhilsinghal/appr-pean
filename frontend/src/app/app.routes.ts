import { CanActivateFn, Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { AuthGuard } from './guards/auth.guard';
import { RequestForm } from './pages/request-form/request-form';
import { roleGuard } from './guards/role-guard.factory';
import { MyRequests } from './pages/my-requests/my-requests';
import { Inbox } from './pages/inbox/inbox';
import { RequestDetail } from './pages/request-detail/request-detail';
import { AdminUsers } from './pages/admin-users/admin-users';
import { Dashboard } from './pages/dashboard/dashboard';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: '', component: Dashboard, canActivate: [AuthGuard] },
  {
    path: 'requests/new',
    component: RequestForm,
    canActivate: [AuthGuard, roleGuard(['user']) as unknown as CanActivateFn],
  },
  {
    path: 'my-requests',
    component: MyRequests,
    canActivate: [AuthGuard, roleGuard(['user']) as unknown as CanActivateFn],
  },
  {
    path: 'inbox',
    component: Inbox,
    canActivate: [AuthGuard, roleGuard(['approver']) as unknown as CanActivateFn],
  },
  { path: 'requests/:id', component: RequestDetail, canActivate: [AuthGuard] },
  {
    path: 'admin/users',
    component: AdminUsers,
    canActivate: [AuthGuard, roleGuard(['admin']) as unknown as CanActivateFn],
  },
];
