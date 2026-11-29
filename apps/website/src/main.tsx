import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes, useLocation, useParams } from 'react-router';
import { detectLang, storeLang, t, detectTheme, storeTheme, formatNumber, loc, UI_STRINGS } from '@waterpulse/ui';
import type { Lang, Localized } from '@waterpulse/ui';
import { ResearchList, ResearchProfile, RESEARCH_LABELS } from '@waterpulse/research/view';
import { researchRegions, getRegion } from '@waterpulse/research';
import { SITE } from './strings';
import '@waterpulse/ui/styles.css';
import './styles.css';

const ALL: Record<string, Localized> = { ...UI_STRINGS, ...SITE };

export function useSiteLang() {
  const [lang, setLang] = useState<Lang>(detectLang());
  const set = (l: Lang) => {
    setLang(l);
    storeLang(l);
  };
  const tt = (key: string) => t(lang, ALL, key);
  return { lang, setLang: set, t: tt, loc: (v: Localized) => loc(lang, v) };
}

function Toggles({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  const [theme, setTheme] = useState(detectTheme());
  return (
    <>
      <label className="row">
        <span className="right-note">Language / Idioma</span>
        <select value={lang} onChange={(e) => setLang(e.target.value as Lang)} aria-label="Language / Idioma">
          <option value="en">English</option>
          <option value="es">Español</option>
        </select>
      </label>
      <label className="row">
        <span className="right-note">Theme</span>
        <select
          value={theme}
          onChange={(e) => {
            const value = e.target.value as 'light' | 'dark';
            setTheme(value);
            storeTheme(value);
          }}
          aria-label="Theme"
        >
          <option value="light">Light / Claro</option>
          <option value="dark">Dark / Oscuro</option>
        </select>
      </label>
    </>
  );
}

function App() {
  const { lang, setLang, t: tt, loc: l } = useSiteLang();
  const location = useLocation();
  const appUrl = (import.meta as unknown as { env: Record<string, string | undefined> }).env?.VITE_APP_URL || '';

  const navItem = (to: string, key: string) => (
    <Link to={to} aria-current={location.pathname === to ? 'page' : undefined}>
      {tt(key)}
    </Link>
  );

  return (
    <>
      <a className="skip-link" href="#main">
        {l(UI_STRINGS['app.skip'])}
      </a>
      <div className="app-banner" role="note">
        {l(UI_STRINGS['app.sampleBanner'])}
      </div>
      <header className="site-header">
        <div className="spread">
          <a className="brand" href="/">
            <span className="dot" aria-hidden="true"></span>
            {l(UI_STRINGS['app.name'])}
          </a>
          {appUrl ? (
            <a className="btn primary" href={appUrl} rel="noreferrer">
              {tt('site.cta')}
            </a>
          ) : (
            <span className="tag">{tt('site.ctaMissing')}</span>
          )}
          <Toggles lang={lang} setLang={setLang} />
        </div>
        <nav className="mainnav" aria-label="Site">
          {navItem('/', 'site.nav.home')}
          {navItem('/research', 'site.nav.research')}
          {navItem('/evidence', 'site.nav.evidence')}
        </nav>
      </header>
      <main className="page" id="main">
        <Routes>
          <Route path="/" element={<Home appUrl={appUrl} />} />
          <Route path="/research" element={<ResearchPage />} />
          <Route path="/research/:slug" element={<ResearchDetailPage />} />
          <Route path="/evidence" element={<EvidencePage />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <p>{tt('site.footerSample')}</p>
        <p>
          {l(UI_STRINGS['app.name'])} · Moracia functional sample · {tt('site.readonlyNote')}
        </p>
      </footer>
    </>
  );
}

function Home({ appUrl }: { appUrl: string }) {
  const { lang, t: tt, loc: l } = useSiteLang();
  return (
    <section className="stack">
      <div className="surface hero">
        <h1>{tt('site.heroTitle')}</h1>
        <p>{tt('site.heroBody')}</p>
        {appUrl ? (
          <p>
            <a className="btn primary" href={appUrl} rel="noreferrer">
              {tt('site.cta')} →
            </a>
          </p>
        ) : (
          <p className="notice">{tt('site.ctaMissing')}</p>
        )}
      </div>
      <div className="stat-grid">
        <div className="stat">
          <div className="label">{l({ en: 'Moracia sample zones', es: 'Zonas de ejemplo Moracia' })}</div>
          <div className="value">{formatNumber(5, lang)}</div>
        </div>
        <div className="stat">
          <div className="label">{l({ en: 'Research profiles (read-only)', es: 'Perfiles de investigación (solo lectura)' })}</div>
          <div className="value">{formatNumber(researchRegions.length, lang)}</div>
        </div>
        <div className="stat">
          <div className="label">{l({ en: 'Sample demand baseline', es: 'Demanda base de ejemplo' })}</div>
          <div className="value">{formatNumber(22500, lang, 'L/day')}</div>
        </div>
      </div>
      <div className="grid-2">
        <div className="surface">
          <h2>{tt('site.whatTitle')}</h2>
          <ul>
            <li>{tt('site.what1')}</li>
            <li>{tt('site.what2')}</li>
            <li>{tt('site.what3')}</li>
            <li>{tt('site.what4')}</li>
            <li>{tt('site.what5')}</li>
          </ul>
        </div>
        <div className="stack">
          <div className="surface">
            <h2>{tt('site.sdgTitle')}</h2>
            <p>{tt('site.sdgBody')}</p>
          </div>
          <div className="surface">
            <h2>{tt('site.peopleTitle')}</h2>
            <p>{tt('site.peopleBody')}</p>
          </div>
        </div>
      </div>
      <p className="right-note">
        {tt('site.readonlyNote')} · <code>data/research-regions.json</code> · <code>data/sources.json</code>
      </p>
    </section>
  );
}

function ResearchPage() {
  const { lang, t: tt } = useSiteLang();
  return (
    <section className="stack">
      <h1>{tt('site.researchTitle')}</h1>
      <p className="notice">{tt('site.researchBody')}</p>
      <ResearchList lang={lang} openHref={(slug) => `/research/${slug}`} />
    </section>
  );
}

function ResearchDetailPage() {
  const { slug } = useParams();
  const { lang, t: tt } = useSiteLang();
  const region = slug ? getRegion(slug) : undefined;
  if (!region) {
    return (
      <section className="stack">
        <Link to="/research">{loc(lang, RESEARCH_LABELS.back)}</Link>
        <p className="notice error">{tt('error.generic')}</p>
      </section>
    );
  }
  return (
    <section className="stack">
      <Link to="/research">{loc(lang, RESEARCH_LABELS.back)}</Link>
      <ResearchProfile region={region} lang={lang} />
    </section>
  );
}

function EvidencePage() {
  const { t: tt } = useSiteLang();
  const items: Array<[string, string]> = [
    ['site.evidenceTitle', 'site.evidenceMethods'],
  ];
  void items;
  const sections: Array<{ title: string; body: string }> = [
    { title: 'Methods', body: 'site.evidenceMethods' },
    { title: 'Data & sources', body: 'site.evidenceData' },
    { title: 'Safety & ethics', body: 'site.evidenceSafety' },
    { title: 'Simulated funding', body: 'site.evidenceFunding' },
    { title: 'Credits', body: 'site.evidenceCredits' },
  ];
  return (
    <section className="stack">
      <h1>{tt('site.evidenceTitle')}</h1>
      {sections.map((s) => (
        <div className="surface" key={s.body}>
          <h2>{s.title}</h2>
          <p>{tt(s.body)}</p>
        </div>
      ))}
    </section>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
