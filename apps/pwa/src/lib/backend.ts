import type { Allocation, Dataset } from '@waterpulse/domain';

export type ConfigPatch = {
  allocation_mode: 'local_only' | 'pooled_simulation';
  transfer_assumption: boolean;
  litres_per_person_day: number;
  horizon_days: number;
};

export interface SessionData {
  id: string;
  revision: number;
  state: Dataset;
}

export interface SavedPlan {
  id: string;
  created_at: string;
  input_revision: number;
  result: Allocation;
  local: boolean;
  mode: string;
  key?: string;
}

export type SaveError =
  | 'REVISION_CONFLICT'
  | 'KEY_REUSE'
  | 'PLAN_LIMIT'
  | 'SESSION_UNAVAILABLE'
  | 'NETWORK'
  | 'ANONYMOUS_DISABLED'
  | 'SCHEMA_MISSING'
  | 'AUTH_REQUIRED'
  | 'UNKNOWN';

export type SaveOutcome =
  | { ok: true; plan: SavedPlan }
  | { ok: false; error: SaveError; retryable: boolean };

export class BackendError extends Error {
  constructor(public error: SaveError, public retryable: boolean) {
    super(error);
  }
}

export interface Summary {
  ok: boolean;
}

export interface Backend {
  mode: 'cloud' | 'local-preview';
  reason?: string;
  getSession(): Promise<SessionData>;
  refresh(): Promise<SessionData>;
  updateConfig(patch: ConfigPatch): Promise<SessionData>;
  preview(): Promise<Allocation>;
  action(action: string, payload: Record<string, unknown>, key: string): Promise<SessionData>;
  edit(kind: 'stock' | 'zone' | 'tank', payload: Record<string, unknown>): Promise<SessionData>;
  subscribe?(refresh: () => void): () => void;
  save(idempotencyKey: string, expectedRevision: number): Promise<SaveOutcome>;
  listPlans(): Promise<SavedPlan[]>;
  getPlan(id: string): Promise<SavedPlan | null>;
  resetDemo(): Promise<SessionData>;
  deleteDemo(): Promise<void>;
}

export function readEnv(): { supabaseUrl?: string; supabaseKey?: string; siteUrl?: string } {
  const env = (import.meta as unknown as { env: Record<string, string | undefined> }).env ?? {};
  return {
    supabaseUrl: env.VITE_SUPABASE_URL?.trim() || undefined,
    supabaseKey: env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() || undefined,
    siteUrl: env.VITE_SITE_URL?.trim() || undefined,
  };
}
