import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { formatNumber, formatPercent, formatDateTime } from '@waterpulse/ui';
import { useApp } from '../lib/store';

const RATE_MIN = 1;
const RATE_MAX = 1000;
const DAYS_MIN = 0.25;
const DAYS_MAX = 30;

type Draft = {
  mode: 'local_only' | 'pooled_simulation';
  transfer: boolean;
  rate: string;
  days: string;
  revision: number;
  saveKey?: string;
};

export function Allocation() {
  const { t, lang, session, applyConfig, savePlan, preview, backendMode, backend, busy, setError } = useApp();
  const DRAFT_KEY = `wp.draft.${session?.id ?? 'none'}`;
  const navigate = useNavigate();

  const [mode, setMode] = useState<'local_only' | 'pooled_simulation'>(session?.state.config.allocation_mode ?? 'pooled_simulation');
  const [transfer, setTransfer] = useState<boolean>(false);
  const [rate, setRate] = useState(String(session?.state.config.litres_per_person_day ?? 15));
  const [days, setDays] = useState(String(session?.state.config.horizon_days ?? 1));
  const [formError, setFormError] = useState<string | null>(null);
  const [previewResult, setPreviewResult] = useState<ReturnType<typeof preview> | null>(null);
  const [saving, setSaving] = useState(false);
  const [previewRevision, setPreviewRevision] = useState<number | null>(null);
  const [saveMessage, setSaveMessage] = useState<{ tone: 'ok' | 'warn' | 'error'; text: string } | null>(null);
  const [saveKey, setSaveKey] = useState<string>(crypto.randomUUID());

  useEffect(() => {
    if (!session) return;
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw) as Draft;
      if (draft.revision === session.revision) {
        setMode(draft.mode);
        setTransfer(draft.transfer);
        setRate(draft.rate);
        setDays(draft.days);
        if (draft.saveKey) setSaveKey(draft.saveKey);
      }
    } catch {
      localStorage.removeItem(DRAFT_KEY);
    }
  }, [session]);

  const draftUnsaved = useMemo<boolean>(() => {
    if (!session) return false;
    return (
      mode !== session.state.config.allocation_mode ||
      days !== String(session.state.config.horizon_days) ||
      rate !== String(session.state.config.litres_per_person_day)
    );
  }, [session, mode, rate, days]);

  const persistDraft = (next: Partial<Draft>) => {
    if (!session) return;
    setPreviewResult(null);
    setPreviewRevision(null);
    const draft: Draft = { mode, transfer, rate, days, revision: session.revision, saveKey, ...next };
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  };

  const configDirty =
    mode !== session?.state.config.allocation_mode ||
    transfer !== session?.state.config.transfer_assumption ||
    Number(rate) !== session?.state.config.litres_per_person_day ||
    Number(days) !== session?.state.config.horizon_days;

  const apply = async () => {
    const rateValue = Number(rate);
    const daysValue = Number(days);
    if (!/^\d+(\.\d{1,3})?$/.test(rate.trim()) || rateValue < RATE_MIN || rateValue > RATE_MAX) {
      setFormError(t('alloc.badRate'));
      return;
    }
    if (!/^\d+(\.\d{1,3})?$/.test(days.trim()) || daysValue < DAYS_MIN || daysValue > DAYS_MAX) {
      setFormError(t('alloc.badDays'));
      return;
    }
    if (mode === 'pooled_simulation' && !transfer) {
      setFormError(t('alloc.assume'));
      return;
    }
    setFormError(null);
    try {
      const fresh = await applyConfig({
        allocation_mode: mode,
        transfer_assumption: transfer,
        litres_per_person_day: Number(rate.trim()),
        horizon_days: Number(days.trim()),
      });
      setSaveMessage({ tone: 'ok', text: t('alloc.applied').replace('{n}', String(fresh.revision)) });
      persistDraft({ revision: fresh.revision });
      return fresh;
    } catch (e) {
      const message = String((e as Error).message || e);
      if (/REVISION_CONFLICT/i.test(message)) setFormError(t('alloc.conflict'));
      else if (/TRANSFER_ASSUMPTION/i.test(message)) setFormError(t('alloc.assume'));
      else if (/INVALID_CONFIG/i.test(message)) setFormError((e as Error).message);
      else setFormError(t('error.generic') + ' ' + message);
      setError(message);
    }
  };

  const runPreview = async () => {
    if (mode === 'pooled_simulation' && !transfer) { setFormError(t('alloc.assume')); return; }
    setSaving(true);
    try {
      const current = configDirty ? await apply() : session;
      if (!current || !backend) return;
      const allocation = await backend.preview();
      setPreviewResult({ok:true,allocation});
      setPreviewRevision(current.revision);
      const key = configDirty ? crypto.randomUUID() : saveKey;
      setSaveKey(key);
      localStorage.setItem(DRAFT_KEY,JSON.stringify({mode,transfer,rate,days,revision:current.revision,saveKey:key}));
    } catch {
      setPreviewResult({ok:false,blockers:['VALIDATION_OR_CONNECTION']});
    } finally {setSaving(false);}
  };

  const save = async () => {
    if (!session || configDirty || previewRevision !== session.revision || (mode === 'pooled_simulation' && !transfer)) return;
    if (previewResult === null) setPreviewResult(preview());
    const previewNow = previewResult ?? preview();
    if (!previewNow.ok) return;
    setSaving(true);
    setSaveMessage(null);
    try {
      const outcome = await savePlan(saveKey, previewRevision);
      if (outcome.ok) {
        localStorage.removeItem(DRAFT_KEY);
        setSaveMessage({
          tone: 'ok',
          text: backendMode === 'cloud' ? t('alloc.savedOk') : t('alloc.savedLocal'),
        });
        navigate(`/plans/${outcome.plan.id}`);
      } else {
        if (outcome.error === 'REVISION_CONFLICT') setSaveMessage({ tone: 'error', text: t('alloc.conflict') });
        else if (outcome.error === 'KEY_REUSE') {
          setSaveKey(crypto.randomUUID());
          setSaveMessage({ tone: 'error', text: t('alloc.keyReuse') });
        } else if (outcome.error === 'PLAN_LIMIT') setSaveMessage({ tone: 'error', text: t('alloc.limit') });
        else if (outcome.error === 'NETWORK') setSaveMessage({ tone: 'warn', text: t('alloc.network') });
        else setSaveMessage({ tone: 'error', text: `${t('error.generic')} (${outcome.error})` });
        if (outcome.retryable) persistDraft({});
      }
    } catch {
      persistDraft({});
      setSaveMessage({tone:'error',text:t('alloc.network')});
    } finally {
      setSaving(false);
    }
  };

  if (!session) {
    return (
      <section className="stack">
        <h1>{t('alloc.title')}</h1>
        <p className="notice">{t('common.loading')}</p>
      </section>
    );
  }

  return (
    <section className="stack">
      <h1>{t('alloc.title')}</h1>
      {draftUnsaved && <p className="notice warn">{t('alloc.draft')}</p>}

      <fieldset>
        <legend>{t('alloc.mode')}</legend>
        <div className="stack">
          <label className="row">
            <input
              type="radio"
              name="mode"
              checked={mode === 'local_only'}
              onChange={() => {
                setMode('local_only');
                persistDraft({ mode: 'local_only' });
              }}
            />
            <span>
              <strong>{t('alloc.localOnly')}</strong> — {t('alloc.localOnlyDesc')}
            </span>
          </label>
          <label className="row">
            <input
              type="radio"
              name="mode"
              checked={mode === 'pooled_simulation'}
              onChange={() => {
                setMode('pooled_simulation');
                persistDraft({ mode: 'pooled_simulation' });
              }}
            />
            <span>
              <strong>{t('alloc.pooled')}</strong> — {t('alloc.pooledDesc')}
            </span>
          </label>
          {mode === 'pooled_simulation' && (
            <label className="row">
              <input
                type="checkbox"
                checked={transfer}
                onChange={(e) => {
                  setTransfer(e.target.checked);
                  persistDraft({ transfer: e.target.checked });
                }}
              />
              <span>{t('alloc.assume')}</span>
            </label>
          )}
        </div>
      </fieldset>

      <div className="row">
        <label>
          {t('alloc.rate')}:{' '}
          <input
            type="text"
            inputMode="decimal"
            value={rate}
            onChange={(e) => {
              setRate(e.target.value);
              persistDraft({ rate: e.target.value });
            }}
            aria-label={t('alloc.rate')}
            style={{ width: '110px' }}
          />
        </label>
        <label>
          {t('alloc.days')}:{' '}
          <input
            type="text"
            inputMode="decimal"
            value={days}
            onChange={(e) => {
              setDays(e.target.value);
              persistDraft({ days: e.target.value });
            }}
            aria-label={t('alloc.days')}
            style={{ width: '110px' }}
          />
        </label>
        <button onClick={() => void apply()} disabled={busy || !configDirty}>
          {t('alloc.apply')}
        </button>
      </div>
      {formError && (
        <p className="notice error" role="alert">
          {formError}
        </p>
      )}
      {saveMessage && (
        <p className={`notice ${saveMessage.tone === 'ok' ? 'ok' : saveMessage.tone === 'warn' ? 'warn' : 'error'}`} role="status">
          {saveMessage.text}
        </p>
      )}

      <div className="row">
        <button disabled={saving} onClick={() => void runPreview()}>{t('alloc.preview')}</button>
        <span className="right-note">{t('alloc.previewHint')}</span>
      </div>

      {previewResult && !previewResult.ok && (
        <div className="notice error" role="alert">
          <strong>{t('alloc.blocked')}</strong>
          <ul>
            {previewResult.blockers.map((b) => (
              <li key={b}>
                <code>{b}</code>
              </li>
            ))}
          </ul>
        </div>
      )}

      {previewResult?.ok && (
        <div className="stack">
          <div className="table-scroll">
            <table className="data">
              <thead>
                <tr>
                  <th scope="col">{t('alloc.zone')}</th>
                  <th scope="col">{t('alloc.demandCol')}</th>
                  <th scope="col">{t('alloc.allocCol')}</th>
                  <th scope="col">{t('alloc.deficitCol')}</th>
                  <th scope="col">{t('alloc.transferCol')}</th>
                </tr>
              </thead>
              <tbody>
                {previewResult.allocation.items.map((item) => (
                  <tr key={item.zone_id}>
                    <td>{item.zone_id}</td>
                    <td>{formatNumber(item.demand_l, lang)}</td>
                    <td>{formatNumber(item.allocated_l, lang)}</td>
                    <td>{formatNumber(item.deficit_l, lang)}</td>
                    <td>{formatNumber(item.net_transfer_l, lang)}</td>
                  </tr>
                ))}
                <tr>
                  <th scope="row">{t('alloc.total')}</th>
                  <th>{formatNumber(previewResult.allocation.demand_l, lang)}</th>
                  <th>{formatNumber(previewResult.allocation.allocated_l, lang)}</th>
                  <th>{formatNumber(previewResult.allocation.deficit_l, lang)}</th>
                    <th>{formatNumber(previewResult.allocation.transfer_l, lang)}</th>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="stat-grid">
            <div className="stat">
              <div className="label">{t('alloc.allocated')}</div>
              <div className="value">{formatNumber(previewResult.allocation.allocated_l, lang, 'L')}</div>
            </div>
            <div className="stat">
              <div className="label">{t('alloc.deficit')}</div>
              <div className="value">{formatNumber(previewResult.allocation.deficit_l, lang, 'L')}</div>
            </div>
            <div className="stat">
              <div className="label">{t('alloc.remaining')}</div>
              <div className="value">{formatNumber(previewResult.allocation.remaining_l, lang, 'L')}</div>
            </div>
            <div className="stat">
              <div className="label">{t('alloc.fulfilment')}</div>
              <div className="value">{formatPercent(previewResult.allocation.fulfillment_percent, lang)}</div>
            </div>
          </div>
          <p className="right-note">
            {t('alloc.modeLabel')}: <code>{previewResult.allocation.mode}</code> · {t('dashboard.replay')}:{' '}
            {formatDateTime(previewResult.allocation.replay_at, lang)}
          </p>
          <div className="row">
            <button className="primary" onClick={() => void save()} disabled={saving || configDirty || previewRevision !== session.revision}>
              {saving ? t('alloc.saving') : t('alloc.save')}
            </button>
            {saveMessage?.tone === 'warn' && (
              <button onClick={() => void save()} disabled={saving || configDirty || previewRevision !== session.revision}>
                {t('alloc.retry').split('.')[0] || t('alloc.retry')}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
