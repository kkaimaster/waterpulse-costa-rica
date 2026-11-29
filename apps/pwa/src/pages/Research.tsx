import { useApp } from '../lib/store';
import { ResearchList } from '@waterpulse/research/view';

export function Research() {
  const { t, lang } = useApp();
  return (
    <section className="stack">
      <h1>{t('research.title')}</h1>
      <p className="notice">{t('research.desc')}</p>
      <ResearchList lang={lang} openHref={(slug) => `/research/${slug}`} />
    </section>
  );
}
