import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  SubscriptionPlan, SubscriptionResponse, StartSubscriptionRequest,
  ConfirmPaymentRequest, PaymentResponse
} from '../models/models';

const API = environment.apiUrl;

@Injectable({ providedIn: 'root' })
export class SubscriptionService {
  constructor(private http: HttpClient) {}

  // GET /api/plans — public
  getPlans(): Observable<SubscriptionPlan[]> {
    return this.http.get<SubscriptionPlan[]>(`${API}/api/plans`);
  }

  // GET /api/subscriptions/my — requires auth
  getMySubscription(): Observable<SubscriptionResponse> {
    return this.http.get<SubscriptionResponse>(`${API}/api/subscriptions/my`);
  }

  // POST /api/subscriptions/start — requires auth — { planId: Guid }
  startSubscription(planId: string): Observable<SubscriptionResponse> {
    const body: StartSubscriptionRequest = { planId };
    return this.http.post<SubscriptionResponse>(`${API}/api/subscriptions/start`, body);
  }

  cancelSubscription(): Observable<any> {
  return this.http.delete(`${API}/api/subscriptions/my`);
  }

  // POST /api/payments/confirm — requires auth — { subscriptionId, paymentMethod }
  confirmPayment(subscriptionId: string, paymentMethod: string): Observable<SubscriptionResponse> {
    const body: ConfirmPaymentRequest = { subscriptionId, paymentMethod: paymentMethod as any };
    return this.http.post<SubscriptionResponse>(`${API}/api/payments/confirm`, body);
  }

  // GET /api/payments/my — requires auth
  getPaymentHistory(): Observable<PaymentResponse[]> {
    return this.http.get<PaymentResponse[]>(`${API}/api/payments/my`);
  }
}

