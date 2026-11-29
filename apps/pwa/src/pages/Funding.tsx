import { formatNumber } from '@waterpulse/ui';
import { useApp } from '../lib/store';

export function Funding() {
  const { t, lang, session, backendMode } = useApp();
  const config = session?.state.config as unknown as Record<string, unknown> | undefined;
  const installedCost = typeof config?.installed_cost_crc === 'number' ? config.installed_cost_crc : null;
  const fxRate = typeof config?.fx_crc_per_usd === 'string' ? Number(config.fx_crc_per_usd) : typeof config?.fx_crc_per_usd === 'number' ? config.fx_crc_per_usd : null;
  const fxStatus = typeof config?.fx_status === 'string' ? config.fx_status : '';
  const campaigns = session?.state.campaigns ?? [];
  const pledges = session?.state.pledges ?? [];
  const pledgedTotal = pledges.reduce((a, p) => a + p.amount_crc, 0);

  return (
    <section className="stack">
      <h1>{t('funding.title')}</h1>
      <p className="notice warn">{t('funding.desc')}</p>
      {config && (
        <div className="stat-grid">
          <div className="stat">
            <div className="label">{t('funding.goal')}</div>
            <div className="value">₡ {formatNumber(installedCost, lang)}</div>
            <div className="note">capacity {formatNumber(22000, lang, 'L')} / tank × scenario</div>
          </div>
          <div className="stat">
            <div className="label">{t('funding.pledged')}</div>
            <div className="value">₡ {formatNumber(pledgedTotal, lang)}</div>
          </div>
          <div className="stat">
            <div className="label">{t('funding.received')}</div>
            <div className="value">₡ {formatNumber(0, lang)}</div>
            <div className="note">{t('common.sample')} — {backendMode === 'cloud' ? t('common.sample') : t('plans.localSuffix')}</div>
          </div>
          <div className="stat">
            <div className="label">{t('funding.fx')}</div>
            <div className="value">₡ {formatNumber(fxRate, lang)} / USD</div>
            <div className="note">{fxStatus === 'illustrative_undated' ? 'illustrative, undated' : fxStatus}</div>
          </div>
        </div>
      )}
      {campaigns.length > 0 && (
        <div className="table-scroll">
          <table className="data">
            <thead>
              <tr>
                <th scope="col">Campaign</th>
                <th scope="col">Zone</th>
                <th scope="col">Goal ₡</th>
                <th scope="col">Confirmed support ₡</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((c) => (
                <tr key={c.id}>
                  <td>{c.id}</td>
                  <td>{c.zone_id}</td>
                  <td>{formatNumber(c.goal_crc, lang)}</td>
                  <td>{formatNumber(c.confirmed_support_crc, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="notice">{t('funding.pendingWP21')}{backendMode !== 'cloud' ? ' ' + t('admin.needsCloud') : ''}</p>
    </section>
  );
}
