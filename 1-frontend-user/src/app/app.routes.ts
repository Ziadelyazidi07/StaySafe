import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Accueil } from './pages/accueil/accueil';
import { Features } from './pages/features/features';
import { Aboutus } from './pages/aboutus/aboutus';
import { Contactus } from './pages/contactus/contactus';
import { Pricing } from './pages/pricing/pricing';
import { Checkout } from './pages/checkout/checkout';
import { ForgotPassword } from './pages/forgot-password/forgot-password';
import { VerifyCode } from './pages/verify-code/verify-code';
import { Profile } from './pages/profile/profile';
import { ResetPassword } from './pages/reset-password/reset-password';
import { EmailConfirmed } from './pages/email-confirmed/email-confirmed';
import { PaymentHistory } from './pages/payment-history/payment-history';
import { Settings } from './pages/settings/settings';
import { authGuard } from './core/guards/auth.guard';
import { NotFound } from './pages/not-found/not-found';

export const routes: Routes = [
  // Public routes
  { path: '',               component: Accueil },
  { path: 'features',       component: Features },
  { path: 'aboutus',        component: Aboutus },
  { path: 'contactus',      component: Contactus },
  { path: 'pricing',        component: Pricing },
  { path: 'login',          component: Login },
  { path: 'register',       component: Login },

  // Auth flows
  { path: 'forgot-password',  component: ForgotPassword },
  { path: 'verify-code',      component: VerifyCode },
  { path: 'reset-password',   component: ResetPassword },   // receives ?token=&email= from backend email
  { path: 'email-confirmed',  component: EmailConfirmed },   // receives ?status=success|error from backend

  // Protected routes
  { path: 'checkout',              component: Checkout,        canActivate: [authGuard] },
  { path: 'checkout/:plan',        component: Checkout,        canActivate: [authGuard] },
  { path: 'profile',               component: Profile,         canActivate: [authGuard] },
  { path: 'settings',              component: Settings,        canActivate: [authGuard] },
  { path: 'payment-history',       component: PaymentHistory,  canActivate: [authGuard] },

  { path: '**', component: NotFound },
];

