import { useEffect, useState } from 'react';
import { NavLink, Route, Routes, useLocation } from 'react-router';
import { useApp } from './lib/store';
import { Dashboard } from './pages/Dashboard';
import { Allocation } from './pages/Allocation';
import { Plans } from './pages/Plans';
import { PlanDetail } from './pages/PlanDetail';
import { Requests } from './pages/Requests';
import { Funding } from './pages/Funding';
import { Admin } from './pages/Admin';
import { Settings } from './pages/Settings';
import { Research } from './pages/Research';
import { ResearchDetail } from './pages/ResearchDetail';

export function App() {
  const { t, lang, setLang, theme, setTheme, backendMode, online, session, busy, error } = useApp();
  const location = useLocation();

  const navItem = (to: string, key: string) => (
    <NavLink to={to} aria-current={location.pathname === to ? 'page' : undefined}>
      {t(key)}
    </NavLink>
  );

  return (
    <>
      <a className="skip-link" href="#main">
        {t('app.skip')}
      </a>
      <ServiceWorkerBanner />
      <div className="app-banner" role="note">
        {t('app.sampleBanner')}
      </div>
      {backendMode === 'local-preview' && (
        <div className="app-banner" role="status" style={{ background: 'var(--danger-bg)', borderBottom: '2px solid var(--danger)' }}>
          {t('banner.local')}
        </div>
      )}
      {!online && (
        <div className="app-banner" role="status">
          {t('app.offline')}
        </div>
      )}
      <header className="site-header">
        <div className="spread">
          <a className="brand" href="/">
            <span className="dot" aria-hidden="true"></span>
            {t('app.name')}
          </a>
          <label className="row" aria-label={t('app.lang')}>
            <span className="right-note">{t('app.lang')}</span>
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as 'en' | 'es')}
              aria-label={t('app.lang')}
            >
              <option value="en">English</option>
              <option value="es">Español</option>
            </select>
          </label>
          <label className="row" aria-label={t('app.theme')}>
            <span className="right-note">{t('app.theme')}</span>
            <select value={theme} onChange={(e) => setTheme(e.target.value as 'light' | 'dark')} aria-label={t('app.theme')}>
              <option value="light">{t('app.themeLight')}</option>
              <option value="dark">{t('app.themeDark')}</option>
            </select>
          </label>
          <span className="tag" aria-label={t('settings.revision')}>
            {session ? `rev ${session.revision}` : 'rev —'}
          </span>
        </div>
        <nav className="mainnav" aria-label={t('app.name')}>
          {navItem('/', 'nav.dashboard')}
          {navItem('/allocation', 'nav.allocation')}
          {navItem('/plans', 'nav.plans')}
          {navItem('/requests', 'nav.requests')}
          {navItem('/funding', 'nav.funding')}
          {navItem('/research', 'nav.research')}
          {navItem('/admin', 'nav.admin')}
          {navItem('/settings', 'nav.settings')}
        </nav>
      </header>
      <main className="page" id="main" aria-busy={busy || undefined}>
        {error && (
          <p className="notice error" role="alert">
            {t('error.generic')} <code>{error}</code>
          </p>
        )}
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/allocation" element={<Allocation />} />
          <Route path="/plans" element={<Plans />} />
          <Route path="/plans/:id" element={<PlanDetail />} />
          <Route path="/requests" element={<Requests />} />
          <Route path="/funding" element={<Funding />} />
          <Route path="/research" element={<Research />} />
          <Route path="/research/:slug" element={<ResearchDetail />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <div>
          {lang === 'es' ? (
            <p>
              Las capacidades, ubicaciones, cifras de población, costos y parámetros de distribución son configurables. Los valores
              de ejemplo no representan asignaciones gubernamentales confirmadas. No se envían alertas gubernamentales ni pagos
              reales.
            </p>
          ) : (
            <p>
              Tank capacities, locations, population figures, costs and distribution parameters are configurable. Sample values do
              not represent confirmed government allocations. No real government alerts or payments are sent.
            </p>
          )}
          <p>
            {t('app.name')} · SDG 6.1 demo · sample replay clock fixed at the Moracia fixture time.
          </p>
        </div>
      </footer>
    </>
  );
}

function ServiceWorkerBanner() {
  const {lang}=useApp();
  const [updateReady, setUpdateReady] = useState(false);
  const [waiting,setWaiting]=useState<ServiceWorker|null>(null);

  useEffect(() => {
    if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return;
    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        if(registration.waiting){setWaiting(registration.waiting);setUpdateReady(true);}
        const ready=()=>window.location.reload();
        navigator.serviceWorker.addEventListener('controllerchange',ready,{once:true});
        registration.addEventListener('updatefound', () => {
          const worker = registration.installing;
          worker?.addEventListener('statechange', () => {
            if (worker.state === 'installed' && navigator.serviceWorker.controller) {setWaiting(registration.waiting??worker);setUpdateReady(true);}
          });
        });
      })
      .catch(() => undefined);
  }, []);

  if (!updateReady) return null;
  return (
    <div className="app-banner" role="status" style={{ background: 'var(--ok-bg)', borderBottom: '2px solid var(--ok)' }}>
      {lang==='en'?'A new version is available.':'Hay una nueva versión disponible.'}{' '}
      <button
        onClick={() => {
          waiting?.postMessage('SKIP_WAITING');
        }}
      >
        {lang==='en'?'Update now':'Actualizar ahora'}
      </button>
    </div>
  );
}