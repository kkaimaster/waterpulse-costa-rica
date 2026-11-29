export type Theme = 'light' | 'dark';

export function detectTheme(): Theme {
  const stored = localStorage.getItem('wp.theme');
  if (stored === 'light' || stored === 'dark') return stored;
  const pref = matchMedia?.('(prefers-color-scheme: dark)').matches;
  return pref ? 'dark' : 'light';
}

export function storeTheme(theme: Theme): void {
  localStorage.setItem('wp.theme', theme);
  document.documentElement.dataset.theme = theme;
}
