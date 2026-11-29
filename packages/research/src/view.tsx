import { loc, formatNumber } from '@waterpulse/ui';
import type { Lang } from '@waterpulse/ui';
import { researchRegions, getSource, type ResearchRegion } from './index';

export function regionMetaLine(region: ResearchRegion): string[] {
  return [region.locality, region.category, region.mode.replace('_', ' ')];
}

export function ResearchList({ lang, openHref }: { lang: Lang; openHref: (slug: string) => string }) {
  return (
    <div className="stack">
      {researchRegions.map((region) => {
        const sources = region.source_ids.map((sid) => getSource(sid)).filter((s) => s !== undefined);
        return (
          <article className="surface" key={region.id} aria-labelledby={`r-${region.id}`}>
            <div className="spread">
              <h3 id={`r-${region.id}`}>{region.name}</h3>
              <span className="tag">{loc(lang, RESEARCH_LABELS.readonly)}</span>
            </div>
            <p className="right-note">{region.locality}</p>
            <p>{loc(lang, region.problem)}</p>
            <p className="right-note">
              {loc(lang, RESEARCH_LABELS.evidence)}: {region.review_date} · {sources.length} {loc(lang, RESEARCH_LABELS.sourcesLabel)}
            </p>
            <a href={openHref(region.id)}>{loc(lang, RESEARCH_LABELS.openDetail)}</a>
          </article>
        );
      })}
    </div>
  );
}

export const RESEARCH_LABELS: Record<string, { en: string; es: string }> = {
  readonly: { en: 'Read-only research', es: 'Investigación de solo lectura' },
  evidence: { en: 'Reviewed', es: 'Revisado' },
  sourcesLabel: { en: 'sources', es: 'fuentes' },
  openDetail: { en: 'View profile', es: 'Ver perfil' },
  problem: { en: 'Documented problem', es: 'Problema documentado' },
  response: { en: 'Existing response', es: 'Respuesta existente' },
  shortTerm: { en: 'Short-term proposal', es: 'Propuesta de corto plazo' },
  longTerm: { en: 'Long-term proposal', es: 'Propuesta de largo plazo' },
  feasibility: { en: 'Feasibility gate', es: 'Compuerta de viabilidad' },
  role: { en: 'WaterPulse future role', es: 'Rol futuro de WaterPulse' },
  funding: { en: 'Potential funding', es: 'Financiamiento potencial' },
  limits: { en: 'Limits', es: 'Límites' },
  metrics: { en: 'Historical metrics (dated, not current)', es: 'Métricas históricas (fechadas, no actuales)' },
  population: { en: 'Population', es: 'Población' },
  supply: { en: 'Current supply L/day', es: 'Suministro actual L/día' },
  demand: { en: 'Demand L/day', es: 'Demanda L/día' },
  gap: { en: 'Gap L/day', es: 'Brecha L/día' },
  cost: { en: 'Estimated cost ₡', es: 'Costo estimado ₡' },
  timeline: { en: 'Implementation timeline', es: 'Cronograma de implementación' },
  unknown: { en: 'Unknown (not verified)', es: 'Desconocido (no verificado)' },
  reviewDate: { en: 'Reviewed', es: 'Revisado' },
  back: { en: 'Back to research', es: 'Volver a investigación' },
  locality: { en: 'Locality', es: 'Localidad' },
  sources: { en: 'Sources', es: 'Fuentes' },
};

export function ResearchProfile({ region, lang, backHref }: { region: ResearchRegion; lang: Lang; backHref?: string }) {
  const labels = RESEARCH_LABELS;
  const section = (key: keyof typeof labels, body: { en: string; es: string }) => (
    <div>
      <h3>{loc(lang, labels[key])}</h3>
      <p>{loc(lang, body)}</p>
    </div>
  );
  const numOrUnknown = (v: number | null) => (v === null ? loc(lang, labels.unknown) : formatNumber(v, lang));
  const sources = region.source_ids.map((sid) => getSource(sid)).filter((s) => s !== undefined);
  const metrics = Object.entries(region.historical_metrics ?? {});

  return (
    <article className="stack" aria-labelledby="region-name">
      <div className="spread">
        <h2 id="region-name">{region.name}</h2>
        <span className="tag">{loc(lang, labels.readonly)}</span>
      </div>
      <p className="right-note">
        {loc(lang, labels.locality)}: {region.locality} · {loc(lang, labels.reviewDate)}: {region.review_date}
      </p>
      {section('problem', region.problem)}
      {section('response', region.existing_response)}
      {section('shortTerm', region.short_term_proposal)}
      {section('longTerm', region.long_term_proposal)}
      {section('feasibility', region.feasibility_gate)}
      {section('role', region.waterpulse_future_role)}
      {section('funding', region.potential_funding)}
      {section('limits', region.limits)}
      <div className="stat-grid">
        <div className="stat">
          <div className="label">{loc(lang, labels.population)}</div>
          <div className="value">{numOrUnknown(region.population)}</div>
        </div>
        <div className="stat">
          <div className="label">{loc(lang, labels.supply)}</div>
          <div className="value">{numOrUnknown(region.current_supply_l_day)}</div>
        </div>
        <div className="stat">
          <div className="label">{loc(lang, labels.demand)}</div>
          <div className="value">{numOrUnknown(region.demand_l_day)}</div>
        </div>
        <div className="stat">
          <div className="label">{loc(lang, labels.gap)}</div>
          <div className="value">{numOrUnknown(region.gap_l_day)}</div>
        </div>
        <div className="stat">
          <div className="label">{loc(lang, labels.cost)}</div>
          <div className="value">{numOrUnknown(region.proposed_cost_crc)}</div>
        </div>
        <div className="stat">
          <div className="label">{loc(lang, labels.timeline)}</div>
          <div className="value">{region.implementation_timeline === null ? loc(lang, labels.unknown) : String(region.implementation_timeline)}</div>
        </div>
      </div>
      {metrics.length > 0 && (
        <div className="surface">
          <h3>{loc(lang, labels.metrics)}</h3>
          <ul>
            {metrics.map(([k, v]) => (
              <li key={k}>
                <code>{k}</code>: {typeof v === 'number' ? formatNumber(v, lang) : String(v)}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div>
        <h3>{loc(lang, labels.sources)}</h3>
        <ul>
          {sources.map((source) => (
            <li key={source.id}>
              <em>{source.title}</em> — {source.publisher}
              {' '}<span className="tag">{source.review_status.replace(/_/g, ' ')}</span>
              <div className="right-note">{source.claim}</div>
              <div className="right-note">{source.limitations}</div>
            </li>
          ))}
        </ul>
      </div>
      {backHref && (
        <a href={backHref}>{loc(lang, labels.back)}</a>
      )}
    </article>
  );
}
