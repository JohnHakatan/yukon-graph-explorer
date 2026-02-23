import type { ConnectionSettings } from '../types/graph';

// ── Connection Profiles ──

export interface ConnectionProfile {
  name: string;
  settings: ConnectionSettings;
}

const PROFILES_KEY = 'yukon-graph-explorer:profiles';
const LAST_PROFILE_KEY = 'yukon-graph-explorer:last-profile';

export function loadProfiles(): ConnectionProfile[] {
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveProfiles(profiles: ConnectionProfile[]): void {
  localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
}

export function getLastProfileName(): string | null {
  return localStorage.getItem(LAST_PROFILE_KEY);
}

export function setLastProfileName(name: string): void {
  localStorage.setItem(LAST_PROFILE_KEY, name);
}

// ── Saved Queries ──

export interface SavedQuery {
  name: string;
  query: string;
}

const QUERIES_KEY = 'yukon-graph-explorer:saved-queries';

export function loadSavedQueries(): SavedQuery[] {
  try {
    const raw = localStorage.getItem(QUERIES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveSavedQueries(queries: SavedQuery[]): void {
  localStorage.setItem(QUERIES_KEY, JSON.stringify(queries));
}
