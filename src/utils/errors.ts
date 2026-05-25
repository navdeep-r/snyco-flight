export class ProviderError extends Error {
  public code: string;
  public statusCode: number;

  constructor(code: string, message: string, statusCode = 500) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
  }
}

export class InvalidRequestError extends ProviderError {
  constructor(message: string) {
    super('invalid_request', message, 400);
  }
}

export class ProviderUnavailableError extends ProviderError {
  constructor(provider: string, message: string) {
    super('provider_unavailable', `${provider} is unavailable: ${message}`, 502);
  }
}

export class ProviderRateLimitError extends ProviderError {
  constructor(provider: string, message: string) {
    super('provider_rate_limited', `${provider} rate limit error: ${message}`, 429);
  }
}

export class TokenRefreshError extends ProviderError {
  constructor(provider: string, message: string) {
    super('token_refresh_failed', `${provider} token refresh failed: ${message}`, 401);
  }
}
