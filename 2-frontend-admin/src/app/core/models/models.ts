// ─── Auth ─────────────────────────────────────────────────────────────────────
export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  email: string;
  fullName: string;
  role: string;
  expiresIn: number;
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
export interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  newUsersToday: number;
  totalSubscriptions: number;
  activeSubscriptions: number;
  pendingSubscriptions: number;
  expiredSubscriptions: number;
  cancelledSubscriptions: number;
  totalRevenue: number;
  revenueToday: number;
  paymentsToday: number;
  subscriptionsByPlan: Record<string, number>;
}

// ─── Users ────────────────────────────────────────────────────────────────────
export interface SyncedUser {
  userId: string;
  fullName: string;
  email: string;
  phone?: string;
  active: boolean;
  role: string;
  createdAt: string;
  syncedAt: string;
}

// ─── Subscriptions ────────────────────────────────────────────────────────────
export interface SyncedSubscription {
  subscriptionId: string;
  userId: string;
  userEmail: string;
  userName: string;
  planName: string;
  planPrice: number;
  status: string;
  startDate?: string;
  endDate?: string;
  createdAt: string;
}

// ─── Payments ─────────────────────────────────────────────────────────────────
export interface SyncedPayment {
  paymentId: string;
  userId: string;
  userEmail: string;
  userName: string;
  subscriptionId: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  status: string;
  transactionId?: string;
  createdAt: string;
}

// ─── Audit ────────────────────────────────────────────────────────────────────
export interface AuditLog {
  id: number;
  action: string;
  performedBy: string;
  targetId?: string;
  targetType?: string;
  details?: string;
  createdAt: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

