import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { formatNumber, formatDateTime, formatPercent } from '@waterpulse/ui';
import { useApp } from '../lib/store';
import type { SavedPlan } from '../lib/backend';

export function Plans() {
  const { t, lang, backend } = useApp();
  const [plans, setPlans] = useState<SavedPlan[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setPlans(await backend?.listPlans() ?? []);
      } catch (e) {
        setError(String((e as Error).message || e));
        setPlans([]);
      }
    };
    void load();
  }, [backend]);

  if (plans === null) return <p className="notice">{t('common.loading')}</p>;
  if (error) return <p className="notice error">{t('error.generic')} {error}</p>;

  return (
    <section className="stack">
      <h1>{t('plans.title')}</h1>
      {plans.length === 0 ? (
        <p className="notice">{t('plans.empty')}</p>
      ) : (
        <div className="table-scroll">
          <table className="data">
            <thead>
              <tr>
                <th scope="col">{t('plans.detailTitle')}</th>
                <th scope="col">{t('alloc.modeLabel')}</th>
                <th scope="col">{t('alloc.allocated')}</th>
                <th scope="col">{t('alloc.deficit')}</th>
                <th scope="col">{t('alloc.fulfilment')}</th>
                <th scope="col">{t('plans.open')}</th>
              </tr>
            </thead>
            <tbody>
              {plans.map((plan) => (
                <tr key={plan.id}>
                  <td>
                    <Link to={`/plans/${plan.id}`}>
                      {formatDateTime(plan.created_at, lang)}{' '}
                      {plan.local ? <span className="tag">{t('plans.localSuffix')}</span> : null}
                    </Link>
                  </td>
                  <td>{plan.mode}</td>
                  <td>{formatNumber(plan.result.allocated_l, lang)}</td>
                  <td>{formatNumber(plan.result.deficit_l, lang)}</td>
                  <td>{formatPercent(plan.result.fulfillment_percent, lang)}</td>
                  <td>
                    <Link to={`/plans/${plan.id}`}>{t('plans.open')}</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
