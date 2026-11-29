import { useApp } from '../lib/store';
import { readEnv } from '../lib/backend';

export function Settings() {
  const { t, backendMode, backendReason, session, resetDemo, deleteDemo, busy, setError } = useApp();
  const env = readEnv();

  const confirmRun = (key: string) => () => {
    const message = t(key);
    if (!window.confirm(message)) return;
    (key === 'settings.resetConfirm' ? resetDemo : deleteDemo)()
      .then(() => setError(null))
      .catch((e: Error) => setError(String(e.message || e)));
  };

  return (
    <section className="stack">
      <h1>{t('settings.title')}</h1>
      <div className="surface">
        <h2>{t('settings.session')}</h2>
        <dl className="stack" style={{ gap: 6 }}>
          <div>
            <dt>{t('settings.backend')}</dt>
            <dd>{t(backendMode === 'cloud' ? 'settings.backendCloud' : 'settings.backendLocal')}</dd>
          </div>
          {backendMode !== 'cloud' && (
            <div>
              <dt>{t('settings.backendReason')}</dt>
              <dd>
                <code>{backendReason ?? '—'}</code>
              </dd>
            </div>
          )}
          <div>
            <dt>{t('settings.revision')}</dt>
            <dd>{session ? `${session.revision} · ${session.id}` : '—'}</dd>
          </div>
        </dl>
        <p className="row">
          <button onClick={confirmRun('settings.resetConfirm')} disabled={busy}>
            {t('settings.reset')}
          </button>
          <button className="danger" onClick={confirmRun('settings.deleteConfirm')} disabled={busy}>
            {t('settings.delete')}
          </button>
        </p>
      </div>
      <p className="notice">{t('settings.privacy')}</p>
      {env.siteUrl && (
        <p>
          <a href={env.siteUrl} rel="noreferrer">
            {t('settings.siteLink')}
          </a>
        </p>
      )}
    </section>
  );
}
