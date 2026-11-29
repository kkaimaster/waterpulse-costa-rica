import { Link, useParams } from 'react-router';
import { useApp } from '../lib/store';
import { ResearchProfile, RESEARCH_LABELS } from '@waterpulse/research/view';
import { loc } from '@waterpulse/ui';
import { getRegion } from '@waterpulse/research';

export function ResearchDetail() {
  const { slug } = useParams();
  const { lang, t } = useApp();
  const region = slug ? getRegion(slug) : undefined;

  if (!region) {
    return (
      <section className="stack">
        <Link to="/research">{t('research.back')}</Link>
        <p className="notice error">{t('error.generic')}</p>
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
