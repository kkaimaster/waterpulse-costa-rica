import { formatNumber } from '@waterpulse/ui';
import { useApp } from '../lib/store';

export function Requests() {
  const { t, lang, session, backendMode } = useApp();

  return (
    <section className="stack">
      <h1>{t('requests.title')}</h1>
      <p className="notice warn">{t('requests.desc')}</p>
      {session && (
        <div className="table-scroll">
          <table className="data">
            <thead>
              <tr>
                <th scope="col">{t('requests.id')}</th>
                <th scope="col">{t('requests.zone')}</th>
                <th scope="col">{t('requests.litres')}</th>
                <th scope="col">{t('requests.urgency')}</th>
                <th scope="col">{t('requests.status')}</th>
              </tr>
            </thead>
            <tbody>
              {(session.state.requests ?? []).map((request) => (
                <tr key={request.id}>
                  <td>
                    {request.id} {request.origin === 'historical_sample_request' && <span className="tag"> {t('requests.historical')}</span>}
                  </td>
                  <td>{request.zone_id}</td>
                  <td>{formatNumber(request.litres, lang)}</td>
                  <td>{request.urgency}</td>
                  <td>{request.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="notice">
        {t('requests.pendingWP18')}
        {backendMode !== 'cloud' ? ' ' + t('admin.needsCloud') : ''}
      </p>
    </section>
  );
}
