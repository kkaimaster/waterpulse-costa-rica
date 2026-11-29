import { allocate, sampleDataset, summarize, DataBlocked, type Allocation, type Dataset, datasetSchema } from '@waterpulse/domain';
import type { Backend, ConfigPatch, SaveOutcome, SavedPlan, SessionData } from './backend';

const STATE_KEY = 'wp.local.state.v1';
const PLANS_KEY = 'wp.local.plans.v1';
const PLAN_LIMIT = 100;

type LocalPlanRow = Omit<SavedPlan, 'local'> & { key: string };

function readState(): SessionData | null {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { id: string; revision: number; state: unknown };
    if (!parsed.id || !Number.isFinite(parsed.revision)) return null;
    return { id: parsed.id, revision: parsed.revision, state: parsed.state as Dataset };
  } catch {
    return null;
  }
}

function writeState(session: SessionData): void {
  localStorage.setItem(STATE_KEY, JSON.stringify({ id: session.id, revision: session.revision, state: session.state }));
}

function readPlans(): LocalPlanRow[] {
  try {
    const raw = localStorage.getItem(PLANS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LocalPlanRow[]) : [];
  } catch {
    return [];
  }
}

function writePlans(plans: LocalPlanRow[]): void {
  localStorage.setItem(PLANS_KEY, JSON.stringify(plans));
}

function seeded(): SessionData {
  const session: SessionData = {
    id: `local-${crypto.randomUUID()}`,
    revision: 1,
    state: structuredClone(sampleDataset) as Dataset,
  };
  writeState(session);
  return session;
}

export class LocalPreviewBackend implements Backend {
  mode = 'local-preview' as const;
  reason?: string;
  private session: SessionData | null = null;

  constructor(reason?: string) {
    this.reason = reason;
  }

  private ensure(): SessionData {
    if (this.session) return this.session;
    const existing = readState();
    if (existing && datasetSchema.safeParse(existing.state).success) {
      this.session = existing;
    } else {
      this.session = seeded();
    }
    return this.session;
  }

  async getSession(): Promise<SessionData> {
    return structuredClone(this.ensure()) as SessionData;
  }

  async refresh(): Promise<SessionData> {
    this.session = null;
    return this.getSession();
  }

  async updateConfig(patch: ConfigPatch): Promise<SessionData> {
    const session = this.ensure();
    const next = structuredClone(session.state) as Dataset;
    next.config = { ...next.config, ...patch };
    const parsedCheck = datasetSchema.safeParse(next);
    if (!parsedCheck.success) throw new Error('INVALID_CONFIG');
    if (next.config.allocation_mode === 'pooled_simulation' && !next.config.transfer_assumption) throw new Error('TRANSFER_ASSUMPTION');
    this.session = { id: session.id, revision: session.revision + 1, state: next };
    writeState(this.session);
    return this.getSession();
  }

  async save(idempotencyKey: string, expectedRevision: number): Promise<SaveOutcome> {
    const session = this.ensure();
    if (session.revision !== expectedRevision) {
      return { ok: false, error: 'REVISION_CONFLICT', retryable: false };
    }
    const plans = readPlans();
    const existingIndex = plans.findIndex((p) => p.key === idempotencyKey);
    if (existingIndex >= 0) {
      return { ok: true, plan: { ...plans[existingIndex], local: true } };
    }
    if (plans.length >= PLAN_LIMIT) return { ok: false, error: 'PLAN_LIMIT', retryable: false };
    let allocation: Allocation;
    try {
      allocation = allocate(session.state);
    } catch (e) {
      if (e instanceof DataBlocked) return { ok: false, error: 'UNKNOWN', retryable: false };
      return { ok: false, error: 'UNKNOWN', retryable: false };
    }
    const record: LocalPlanRow = {
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      input_revision: expectedRevision,
      result: allocation,
      mode: allocation.mode,
      key: idempotencyKey,
    };
    plans.unshift(record);
    writePlans(plans);
    return { ok: true, plan: { ...record, local: true } };
  }

  async preview(): Promise<Allocation> { return allocate(this.ensure().state); }
  async action(): Promise<SessionData> { throw new Error('CLOUD_REQUIRED'); }
  async edit(): Promise<SessionData> { throw new Error('CLOUD_REQUIRED'); }

  async listPlans(): Promise<SavedPlan[]> {
    return readPlans().map((p) => ({ ...p, local: true }));
  }

  async getPlan(id: string): Promise<SavedPlan | null> {
    const found = readPlans().find((p) => p.id === id);
    return found ? { ...found, local: true } : null;
  }

  async resetDemo(): Promise<SessionData> {
    localStorage.removeItem(STATE_KEY);
    localStorage.removeItem(PLANS_KEY);
    localStorage.removeItem('wp.draft');
    this.session = null;
    return this.getSession();
  }

  async deleteDemo(): Promise<void> {
    localStorage.removeItem(STATE_KEY);
    localStorage.removeItem(PLANS_KEY);
    localStorage.removeItem('wp.draft');
    this.session = null;
  }
}

export function previewFromState(state: Dataset): { ok: true; allocation: Allocation } | { ok: false; blockers: string[] } {
  try {
    return { ok: true, allocation: allocate(state) };
  } catch (e) {
    if (e instanceof DataBlocked) return { ok: false, blockers: [...new Set(e.codes)] };
    return { ok: false, blockers: ['UNKNOWN'] };
  }
}

export function summaryFromState(state: Dataset): ReturnType<typeof summarize> {
  return summarize(state);
}
