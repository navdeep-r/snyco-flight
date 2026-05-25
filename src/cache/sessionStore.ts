import { ProviderSearchResult } from '../types/provider.js';

const sessions: Record<string, ProviderSearchResult> = {};

export function saveSession(session: ProviderSearchResult) {
  sessions[session.sessionId] = session;
}

export function getSession(sessionId: string) {
  return sessions[sessionId] ?? null;
}
