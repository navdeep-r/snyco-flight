interface TokenEntry {
  token: string;
  expiresAt: number;
}

const tokenStore: Record<string, TokenEntry> = {};

export function getCachedToken(provider: string) {
  const entry = tokenStore[provider];
  if (!entry) return null;
  return Date.now() < entry.expiresAt ? entry.token : null;
}

export function cacheToken(provider: string, token: string, expiresInSeconds: number) {
  tokenStore[provider] = {
    token,
    expiresAt: Date.now() + expiresInSeconds * 1000
  };
}

export function invalidateToken(provider: string) {
  delete tokenStore[provider];
}
