import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';
import { Login } from './pages/login/login';
import { Dashboard } from './pages/dashboard/dashboard';
import { Users } from './pages/users/users';
import { Subscriptions } from './pages/subscriptions/subscriptions';
import { Payments } from './pages/payments/payments';
import { Audit } from './pages/audit/audit';
import { Layout } from './layout/layout';

export const routes: Routes = [
  { path: 'login', component: Login },
  {
    path: '',
    component: Layout,
    canActivate: [adminGuard],
    children: [
      { path: '',              redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard',     component: Dashboard },
      { path: 'users',         component: Users },
      { path: 'subscriptions', component: Subscriptions },
      { path: 'payments',      component: Payments },
      { path: 'audit',         component: Audit },
    ]
  },
  { path: '**', redirectTo: '' }
];

