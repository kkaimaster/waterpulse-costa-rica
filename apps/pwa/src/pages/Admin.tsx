import { formatNumber, formatDateTime } from '@waterpulse/ui';
import { useApp } from '../lib/store';
import { Link } from 'react-router';

export function Admin() {
  const { t, lang, session, backendMode } = useApp();
  const tanks = session?.state.tanks ?? [];

  return (
    <section className="stack">
      <h1>{t('admin.title')}</h1>
      <p className="notice">{t('admin.title2')}</p>
      <p className="notice warn">{t('admin.editingSoon')}</p>
      <p className="row">
        <Link className="btn" to="/allocation">
          {t('nav.allocation')}
        </Link>
        {backendMode !== 'cloud' && <span className="right-note">{t('admin.needsCloud')}</span>}
      </p>
      <div className="surface">
        <h2>{t('admin.tanks')}</h2>
        <div className="table-scroll">
          <table className="data">
            <thead>
              <tr>
                <th scope="col">{t('admin.tankId')}</th>
                <th scope="col">{t('admin.zone')}</th>
                <th scope="col">{t('admin.capacity')}</th>
                <th scope="col">{t('admin.stock')}</th>
                <th scope="col">{t('admin.measured')}</th>
              </tr>
            </thead>
            <tbody>
              {tanks.map((tank) => (
                <tr key={tank.id}>
                  <td>{tank.id}</td>
                  <td>{tank.zone_id}</td>
                  <td>{formatNumber(tank.capacity_l, lang)}</td>
                  <td>{tank.stock_l === null ? t('common.unknown') : formatNumber(tank.stock_l, lang)}</td>
                  <td>{formatDateTime(tank.measured_at, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
