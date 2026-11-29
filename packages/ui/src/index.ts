import type { Lang, Localized } from './i18n';
import type { Theme } from './theme';

export const UI_STRINGS: Record<string, Localized> = {
  'app.name': { en: 'WaterPulse Costa Rica', es: 'WaterPulse Costa Rica' },
  'app.sampleBanner': {
    en: 'SAMPLE data — fictional Moracia demonstration. Not real tank sites or government allocations.',
    es: 'Datos de EJEMPLO — demostración ficticia de Moracia. No son sitios reales de tanques ni asignaciones del Gobierno.',
  },
  'app.lang': { en: 'Language', es: 'Idioma' },
  'app.theme': { en: 'Theme', es: 'Tema' },
  'app.themeLight': { en: 'Light', es: 'Claro' },
  'app.themeDark': { en: 'Dark', es: 'Oscuro' },
  'app.skip': { en: 'Skip to main content', es: 'Saltar al contenido principal' },
  'app.offline': { en: 'You appear to be offline. Saved plans require a connection.', es: 'Parece que está sin conexión. Guardar planes requiere conexión.' },
  'common.unknown': { en: 'Unknown', es: 'Desconocido' },
  'common.notApplicable': { en: 'Not applicable', es: 'No aplica' },
  'common.loading': { en: 'Loading…', es: 'Cargando…' },
  'common.retry': { en: 'Retry', es: 'Reintentar' },
  'common.back': { en: 'Back', es: 'Volver' },
  'common.litres': { en: 'L', es: 'L' },
  'common.people': { en: 'people', es: 'personas' },
  'common.sample': { en: 'Sample', es: 'Ejemplo' },
  'common.readonly': { en: 'Read-only', es: 'Solo lectura' },
};

export function formatNumber(value: number | null, lang: Lang, unit?: string): string {
  if (value === null || !Number.isFinite(value)) return UI_STRINGS['common.unknown'][lang];
  const n = new Intl.NumberFormat(lang === 'es' ? 'es-CR' : 'en-CA', { maximumFractionDigits: 2 }).format(value);
  return unit ? `${n} ${unit}` : n;
}

export function formatDateTime(iso: string | null, lang: Lang): string {
  if (!iso) return UI_STRINGS['common.unknown'][lang];
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return UI_STRINGS['common.unknown'][lang];
  return new Intl.DateTimeFormat(lang === 'es' ? 'es-CR' : 'en-CA', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Costa_Rica',
  }).format(date);
}

export function formatPercent(value: number | null, lang: Lang): string {
  if (value === null) return UI_STRINGS['common.notApplicable'][lang];
  return new Intl.NumberFormat(lang === 'es' ? 'es-CR' : 'en-CA', { maximumFractionDigits: 2 }).format(value) + '%';
}

export type { Lang, Localized, Theme };
export { detectLang, storeLang, t, loc } from './i18n';
export { detectTheme, storeTheme } from './theme';
