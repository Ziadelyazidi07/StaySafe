// ─── Auth Models ──────────────────────────────────────────────────────────────

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SocialLoginRequest {
  idToken: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  email: string;
  token: string;
  newPassword: string;
}

export interface AuthResponse {
  token: string;
  expiresAtUtc: string;
  refreshToken: string;
  refreshTokenExpiresAt: string;
  message?: string;
}

export interface GoogleAuthResponse {
  requiresConfirmation?: boolean;
  email?: string;
  message?: string;
  token?: string;
  refreshToken?: string;
  expiresAtUtc?: string;
  refreshTokenExpiresAt?: string;
}

export interface MeResponse {
  adminId: string;
  email: string;
}

// ─── Profile Models ───────────────────────────────────────────────────────────

export interface ProfileResponse {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  createdAt: string;
  isActive: boolean;
}

export interface UpdateProfileRequest {
  fullName: string;
  phone?: string;
}

// ─── Subscription Plan Models ─────────────────────────────────────────────────

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  durationInDays: number;
  description?: string;
}

// ─── Subscription Models ──────────────────────────────────────────────────────

export type SubscriptionStatus = 'Pending' | 'Active' | 'Expired' | 'Cancelled';

export interface SubscriptionResponse {
  id: string;
  status: SubscriptionStatus;
  createdAt: string;
  startDate?: string;
  endDate?: string;
  planId: string;
  planName: string;
  planPrice: number;
  planDurationInDays: number;
}

export interface StartSubscriptionRequest {
  planId: string;
}

// ─── Payment Models ───────────────────────────────────────────────────────────

export type PaymentMethod = 'CreditCard' | 'DebitCard' | 'BankTransfer' | 'PayPal';
export type PaymentStatus = 'Pending' | 'Completed' | 'Failed' | 'Refunded';

export interface ConfirmPaymentRequest {
  subscriptionId: string;
  paymentMethod: PaymentMethod;
}

export interface PaymentResponse {
  id: string;
  subscriptionId: string;
  amount: number;
  currency: string;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  transactionId?: string;
  createdAt: string;
}

// ─── Stripe Models ────────────────────────────────────────────────────────────

export interface StripePaymentIntent {
  clientSecret: string;
  paymentIntentId: string;
}

// ─── User Store ───────────────────────────────────────────────────────────────

export interface UserInfo {
  fullName: string;
  email: string;
  phoneNumber?: string;
}

// ─── API Error ────────────────────────────────────────────────────────────────

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}

