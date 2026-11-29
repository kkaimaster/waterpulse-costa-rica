export type Lang = 'en' | 'es';
export type Localized = { en: string; es: string };

export function detectLang(): Lang {
  const stored = localStorage.getItem('wp.lang');
  if (stored === 'en' || stored === 'es') return stored;
  const nav = navigator.language?.toLowerCase() ?? 'en';
  return nav.startsWith('es') ? 'es' : 'en';
}

export function storeLang(lang: Lang): void {
  localStorage.setItem('wp.lang', lang);
  document.documentElement.lang = lang;
}

export function t(lang: Lang, strings: Record<string, Localized>, key: string): string {
  const entry = strings[key];
  if (!entry) return key;
  return entry[lang] ?? entry.en;
}

export function loc(lang: Lang, value: Localized): string {
  return value[lang] ?? value.en;
}
