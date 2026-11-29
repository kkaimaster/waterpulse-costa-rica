import { formatNumber, formatDateTime } from '@waterpulse/ui';
import { useApp } from '../lib/store';

export function Dashboard() {
  const { t, lang, session, summarizeState, busy, reloadSession, backendMode } = useApp();
  const summary = summarizeState();

  if (!session || !summary) {
    return (
      <section className="stack">
        <h1>{t('dashboard.title')}</h1>
        <p className="notice">{t('common.loading')}</p>
      </section>
    );
  }

  const issues = summary.issues;
  const zoneRows = summary.zones;

  return (
    <section className="stack">
      <div className="spread">
        <h1>{t('dashboard.title')}</h1>
        <button onClick={() => void reloadSession()} disabled={busy}>
          {t('common.retry')}
        </button>
      </div>
      <p className="notice">
        {t('dashboard.replay')}: <strong>{formatDateTime(summary.replay_at, lang)}</strong> · America/Costa_Rica ·{' '}
        {t('common.sample')}
      </p>
      <div className="stat-grid">
        <div className="stat">
          <div className="label">{t('dashboard.stock')}</div>
          <div className="value">
            {formatNumber(summary.known_stock_l, lang, 'L')}
          </div>
          <div className="note">{issues.length === 0 ? t('dashboard.noIssues') : t('dashboard.watchout')}</div>
        </div>
        <div className="stat">
          <div className="label">{t('dashboard.capacity')}</div>
          <div className="value">{formatNumber(summary.capacity_l, lang, 'L')}</div>
        </div>
        <div className="stat">
          <div className="label">{t('dashboard.population')}</div>
          <div className="value">
            {summary.population === null ? t('common.unknown') : formatNumber(summary.population, lang)}
          </div>
        </div>
        <div className="stat">
          <div className="label">{t('dashboard.demand')}</div>
          <div className="value">{summary.demand_l === null ? t('common.unknown') : formatNumber(summary.demand_l, lang, 'L')}</div>
          <div className="note">{formatNumber(session.state.config.litres_per_person_day, lang)} L/person/day · {formatNumber(session.state.config.horizon_days, lang)} d</div>
        </div>
      </div>

      {issues.length > 0 ? (
        <div className="notice warn" role="alert">
          <h2>{t('dashboard.issues')}</h2>
          <ul>
            {issues.map((issue) => (
              <li key={issue.tank_id}>
                <code>{issue.tank_id}</code>: {issue.codes.join(', ')}
              </li>
            ))}
          </ul>
          <p className="right-note">{t('alloc.blocked')} — {t('alloc.previewHint')}</p>
        </div>
      ) : (
        <p className="notice ok">{t('dashboard.noIssues')}</p>
      )}

      <div className="surface">
        <h2>{t('dashboard.zonesTitle')}</h2>
        <div className="table-scroll">
          <table className="data">
            <thead>
              <tr>
                <th scope="col">{t('alloc.zone')}</th>
                <th scope="col">{t('common.people')}</th>
                <th scope="col">{t('dashboard.zoneDemand')}</th>
                <th scope="col">{t('dashboard.zoneStock')}</th>
                <th scope="col">{t('dashboard.zoneReserve')}</th>
              </tr>
            </thead>
            <tbody>
              {zoneRows.map((z) => (
                <tr key={z.id}>
                  <td>{z.id}</td>
                  <td>{z.population === null ? t('common.unknown') : formatNumber(z.population, lang)}</td>
                  <td>{z.demand_l === null ? t('common.unknown') : formatNumber(z.demand_l, lang)}</td>
                  <td>{formatNumber(z.known_stock_l, lang)}</td>
                  <td>{formatNumber(z.essential_reserve_l, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="notice">{t('dashboard.watchout')}</p>
      <p className="right-note">
        {t('settings.backend')}: {t(backendMode === 'cloud' ? 'settings.backendCloud' : 'settings.backendLocal')}
      </p>
    </section>
  );
}
