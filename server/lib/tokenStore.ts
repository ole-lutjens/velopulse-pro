// In-memory token store for development use.
// Tokens are lost when the server restarts — this is intentional for local dev.

export interface TokenSet {
  access_token: string;
  refresh_token: string;
  expires_at: number; // Unix timestamp (seconds)
  athlete_id?: number;
}

const tokens = new Map<string, TokenSet>();

export function getTokens(platform: string): TokenSet | undefined {
  return tokens.get(platform);
}

export function setTokens(platform: string, tokenSet: TokenSet): void {
  tokens.set(platform, tokenSet);
}

export function clearTokens(platform: string): void {
  tokens.delete(platform);
}

export function hasTokens(platform: string): boolean {
  return tokens.has(platform);
}

export function isTokenExpired(platform: string): boolean {
  const t = tokens.get(platform);
  if (!t) return true;
  return Date.now() / 1000 >= t.expires_at - 60; // 60s buffer
}
