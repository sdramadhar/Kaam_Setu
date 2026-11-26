import {
  JobDto,
  WorkerProfileDto,
  DispatchOfferDto,
  AssignmentDto,
  PaymentReceiptDto,
} from '@shramsetu/shared-types';

export interface ApiClientOptions {
  baseUrl: string;
  authToken?: string;
}

export class ShramSetuApiClient {
  private baseUrl: string;
  private authToken?: string;

  constructor(options: ApiClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/$/, '');
    this.authToken = options.authToken;
  }

  setAuthToken(token: string) {
    this.authToken = token;
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.authToken) {
      headers['Authorization'] = `Bearer ${this.authToken}`;
    }

    const res = await fetch(url, { ...options, headers });
    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(`API Request Error [${res.status}]: ${errBody}`);
    }
    return res.json();
  }

  async getHealth(): Promise<{ status: string; uptime: number; services: Record<string, string> }> {
    return this.request('/api/v1/health');
  }

  async getJobs(params: { radiusMeters?: number; trade?: string } = {}): Promise<JobDto[]> {
    const q = new URLSearchParams();
    if (params.radiusMeters) q.set('radiusMeters', params.radiusMeters.toString());
    if (params.trade) q.set('trade', params.trade);
    return this.request(`/api/v1/jobs?${q.toString()}`);
  }

  async getWorkers(params: { radiusMeters?: number; trade?: string } = {}): Promise<WorkerProfileDto[]> {
    const q = new URLSearchParams();
    if (params.radiusMeters) q.set('radiusMeters', params.radiusMeters.toString());
    if (params.trade) q.set('trade', params.trade);
    return this.request(`/api/v1/workers?${q.toString()}`);
  }

  async acceptDispatchOffer(offerId: string): Promise<AssignmentDto> {
    return this.request(`/api/v1/dispatch/offers/${offerId}/accept`, {
      method: 'POST',
      body: JSON.stringify({ trackingConsent: true }),
    });
  }

  async checkInWorksite(assignmentId: string, latitude: number, longitude: number): Promise<{ verified: boolean; distanceMeters: number }> {
    return this.request('/api/v1/attendance/check-in', {
      method: 'POST',
      body: JSON.stringify({ assignmentId, location: { latitude, longitude } }),
    });
  }

  async authorizePayment(assignmentId: string, amountPaise: number): Promise<PaymentReceiptDto> {
    return this.request('/api/v1/payments/authorize', {
      method: 'POST',
      body: JSON.stringify({ assignmentId, amountPaise, idempotencyKey: `pay_${Date.now()}` }),
    });
  }
}
