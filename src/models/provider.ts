export interface ProviderCredential {
  provider: 'amadeus' | 'google';
  clientId?: string;
  clientSecret?: string;
  refreshToken?: string;
  environment?: 'test' | 'production';
}

export interface ProviderAuditLog {
  logId: string;
  provider: string;
  requestPath: string;
  requestPayload: Record<string, unknown> | null;
  responseStatus: number;
  responseBody: Record<string, unknown> | null;
  createdAt: string;
}
