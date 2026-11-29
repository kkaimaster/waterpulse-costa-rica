import { createClient, type SupabaseClient, type PostgrestError } from '@supabase/supabase-js';
import { datasetSchema, type Allocation } from '@waterpulse/domain';
import type { Backend, ConfigPatch, SaveOutcome, SavedPlan, SaveError, SessionData } from './backend';

type SessionRow = { id: string; revision: number; state: unknown; expires_at?: string };
type PlanRow = { id: string; created_at: string; input_revision: number; result: Allocation; idempotency_key?: string };

function mapError(e: unknown): { error: SaveError; retryable: boolean } {
  const pgErr = e as PostgrestError;
  const message = pgErr?.message ?? String((e as Error)?.message ?? e);
  if (/REVISION_CONFLICT/i.test(message)) return { error: 'REVISION_CONFLICT', retryable: false };
  if (/KEY_REUSE/i.test(message)) return { error: 'KEY_REUSE', retryable: false };
  if (/PLAN_LIMIT/i.test(message)) return { error: 'PLAN_LIMIT', retryable: false };
  if (/SESSION_UNAVAILABLE|SESSION_EXPIRED|AUTH_REQUIRED/i.test(message)) return { error: 'SESSION_UNAVAILABLE', retryable: false };
  if (/Failed to fetch|NetworkError|fetch failed/i.test(message)) return { error: 'NETWORK', retryable: true };
  if (/relid|does not exist|PGRST205/i.test(message)) return { error: 'SCHEMA_MISSING', retryable: false };
  return { error: 'UNKNOWN', retryable: true };
}

export class CloudBackend implements Backend {
  mode = 'cloud' as const;
  reason: string | undefined;
  private client: SupabaseClient;
  private session: SessionData | null = null;

  constructor(url: string, key: string) {
    this.client = createClient(url, key, {
      auth: { persistSession: true, autoRefreshToken: true, storageKey: 'wp.auth', flowType: 'implicit' },
      global: { fetch: (url, options) => fetch(url, { ...options, signal: options?.signal ?? AbortSignal.timeout(15000) }) },
    });
  }

  async hasAuth(): Promise<boolean> { return !!(await this.client.auth.getSession()).data.session; }

  async ensureAuth(captchaToken?: string): Promise<void> {
    const { data } = await this.client.auth.getSession();
    if (data.session) return;
    const { error } = await this.client.auth.signInAnonymously({ options: { captchaToken } });
    if (error) {
      if (/anonymous/i.test(error.message)) throw new Error('ANONYMOUS_DISABLED');
      throw new Error(error.code ?? 'AUTH_FAILED');
    }
  }

  private rowToSession(row: SessionRow, fallbackId?: string): SessionData {
    return {
      id: row.id ?? fallbackId ?? 'unknown',
      revision: row.revision ?? 1,
      state: datasetSchema.parse(row.state),
    };
  }

  async getSession(): Promise<SessionData> {
    if (this.session) return this.session;
    await this.ensureAuth();
    const existing = await this.client.from('demo_sessions').select('id,revision,state,expires_at').maybeSingle();
    if (existing.error) throw new Error(mapError(existing.error).error);
    if (existing.data) {
      this.session = this.rowToSession(existing.data as SessionRow);
      return this.session;
    }
    const { data, error } = await this.client.rpc('start_demo');
    if (error) {
      const m = mapError(error);
      throw new Error(m.error);
    }
    const row = data as unknown as SessionRow;
    this.session = this.rowToSession(row);
    return this.session;
  }

  async refresh(): Promise<SessionData> {
    this.session = null;
    await this.ensureAuth();
    const { data, error } = await this.client.from('demo_sessions').select('id,revision,state').maybeSingle();
    if (error || !data) throw new Error(mapError(error).error);
    this.session = this.rowToSession(data as SessionRow);
    return this.session;
  }

  async updateConfig(patch: ConfigPatch): Promise<SessionData> {
    const current = this.session ?? (await this.getSession());
    const { data, error } = await this.client.rpc('update_config', {
      p_session: current.id,
      p_revision: current.revision,
      p_mode: patch.allocation_mode,
      p_transfer: patch.transfer_assumption,
      p_rate: patch.litres_per_person_day,
      p_days: patch.horizon_days,
    });
    if (error) throw new Error(mapError(error).error);
    const row = data as unknown as SessionRow;
    this.session = this.rowToSession(row, current.id);
    this.session.state = row.state as SessionData['state'];
    return this.session;
  }

  async save(idempotencyKey: string, expectedRevision: number): Promise<SaveOutcome> {
    const current = this.session ?? (await this.getSession());
    const { data, error } = await this.client.rpc('save_plan', {
      p_session: current.id,
      p_revision: expectedRevision,
      p_key: idempotencyKey,
    });
    if (error) {
      const m = mapError(error);
      return { ok: false, ...m };
    }
    const row = (Array.isArray(data) ? data[0] : data) as unknown as PlanRow;
    return {
      ok: true,
      plan: {
        id: row.id,
        created_at: row.created_at,
        input_revision: row.input_revision,
        result: row.result,
        mode: row.result?.mode ?? 'unknown',
        local: false,
      },
    };
  }

  async preview(): Promise<Allocation> {
    const current = this.session ?? await this.getSession();
    const { data, error } = await this.client.rpc('preview_plan', { p_session: current.id });
    if (error) throw new Error(mapError(error).error);
    return data as Allocation;
  }

  async action(action: string, payload: Record<string, unknown>, key: string): Promise<SessionData> {
    const current = this.session ?? await this.getSession();
    const { data, error } = await this.client.rpc('simulate_action', { p_session: current.id, p_revision: current.revision, p_key: key, p_action: action, p_payload: payload });
    if (error) throw new Error(error.message);
    this.session = this.rowToSession(data as SessionRow);
    return this.session;
  }

  async edit(kind: 'stock' | 'zone' | 'tank', payload: Record<string, unknown>): Promise<SessionData> {
    const current = this.session ?? await this.getSession();
    const names = { stock: 'record_stock', zone: 'update_zone', tank: 'update_tank' };
    const { data, error } = await this.client.rpc(names[kind], { p_session: current.id, p_revision: current.revision, ...payload });
    if (error) throw new Error(error.message);
    this.session = this.rowToSession(data as SessionRow);
    return this.session;
  }

  subscribe(refresh: () => void): () => void {
    if (!this.session) return () => {};
    const channel = this.client.channel(`session:${this.session.id}`).on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'demo_sessions', filter: `id=eq.${this.session.id}` }, refresh).subscribe(status => { if(status==='SUBSCRIBED') refresh(); });
    const onOnline = () => refresh();
    window.addEventListener('online', onOnline);
    return () => { window.removeEventListener('online', onOnline); void this.client.removeChannel(channel); };
  }

  async listPlans(): Promise<SavedPlan[]> {
    await this.ensureAuth();
    const { data, error } = await this.client
      .from('plans')
      .select('id,created_at,input_revision,result')
      .order('created_at', { ascending: false })
      .limit(100);
    if (error) throw new Error(mapError(error).error);
    return (data as unknown as PlanRow[]).map((row) => ({
      id: row.id,
      created_at: row.created_at,
      input_revision: row.input_revision,
      result: row.result,
      mode: row.result?.mode ?? 'unknown',
      local: false,
    }));
  }

  async getPlan(id: string): Promise<SavedPlan | null> {
    await this.ensureAuth();
    const { data, error } = await this.client.from('plans').select('id,created_at,input_revision,result').eq('id', id).maybeSingle();
    if (error || !data) return null;
    const row = data as unknown as PlanRow;
    return {
      id: row.id,
      created_at: row.created_at,
      input_revision: row.input_revision,
      result: row.result,
      mode: row.result?.mode ?? 'unknown',
      local: false,
    };
  }

  async resetDemo(): Promise<SessionData> {
    const current = this.session ?? (await this.getSession());
    const { error } = await this.client.rpc('delete_demo', { p_session: current.id });
    if (error) throw new Error(mapError(error).error);
    this.session = null;
    Object.keys(localStorage).filter(key => key.startsWith('wp.draft')).forEach(key => localStorage.removeItem(key));
    return this.getSession();
  }

  async deleteDemo(): Promise<void> {
    const current = this.session ?? (await this.getSession());
    const { error } = await this.client.rpc('delete_demo', { p_session: current.id });
    if (error) throw new Error(mapError(error).error);
    this.session = null;
    Object.keys(localStorage).filter(key => key.startsWith('wp.draft')).forEach(key => localStorage.removeItem(key));
    await this.client.auth.signOut({ scope: 'local' });
  }
}
