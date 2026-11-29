import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { formatNumber, formatDateTime, formatPercent } from '@waterpulse/ui';
import { useApp } from '../lib/store';
import type { SavedPlan } from '../lib/backend';

export function PlanDetail() {
  const { id } = useParams();
  const { t, lang, backend } = useApp();
  const [plan, setPlan] = useState<SavedPlan | null | 'missing'>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const found = (await backend?.getPlan(id ?? '')) ?? null;
        setPlan(found ?? 'missing');
      } catch {
        setPlan('missing');
      }
    };
    void load();
  }, [backend, id]);

  if (plan === null) return <p className="notice">{t('common.loading')}</p>;
  if (plan === 'missing')
    return (
      <section className="stack">
        <Link to="/plans">{t('plans.back')}</Link>
        <p className="notice error">{t('error.generic')}</p>
      </section>
    );

  return (
    <section className="stack">
      <div className="spread">
        <h1>{t('plans.detailTitle')}</h1>
        <Link to="/plans">{t('plans.back')}</Link>
      </div>
      <p className="notice">
        {t('plans.immutable')} · {formatDateTime(plan.created_at, lang)} ·{' '}
        <span className="tag">{plan.local ? t('plans.localSuffix') : t('settings.backendCloud')}</span>
      </p>
      <div className="stat-grid">
        <div className="stat">
          <div className="label">{t('alloc.allocated')}</div>
          <div className="value">{formatNumber(plan.result.allocated_l, lang, 'L')}</div>
        </div>
        <div className="stat">
          <div className="label">{t('alloc.deficit')}</div>
          <div className="value">{formatNumber(plan.result.deficit_l, lang, 'L')}</div>
        </div>
        <div className="stat">
          <div className="label">{t('alloc.remaining')}</div>
          <div className="value">{formatNumber(plan.result.remaining_l, lang, 'L')}</div>
        </div>
        <div className="stat">
          <div className="label">{t('alloc.fulfilment')}</div>
          <div className="value">{formatPercent(plan.result.fulfillment_percent, lang)}</div>
        </div>
        <div className="stat">
          <div className="label">{t('alloc.transferTotal')}</div>
          <div className="value">{formatNumber(plan.result.transfer_l, lang, 'L')}</div>
        </div>
        <div className="stat">
          <div className="label">{t('settings.revision')}</div>
          <div className="value">{plan.input_revision}</div>
        </div>
      </div>
      <p className="right-note">
        {t('alloc.modeLabel')}: <code>{plan.result.mode}</code> · {t('dashboard.replay')}: {formatDateTime(plan.result.replay_at, lang)}
      </p>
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
            {plan.result.items.map((item) => (
              <tr key={item.zone_id}>
                <td>{item.zone_id}</td>
                <td>{formatNumber(item.demand_l, lang)}</td>
                <td>{formatNumber(item.allocated_l, lang)}</td>
                <td>{formatNumber(item.deficit_l, lang)}</td>
                <td>{formatNumber(item.net_transfer_l, lang)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
