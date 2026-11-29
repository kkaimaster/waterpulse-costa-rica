import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { detectLang, storeLang, t as translate, type Lang, type Localized } from '@waterpulse/ui';
import { detectTheme, storeTheme, type Theme } from '@waterpulse/ui';
import { UI_STRINGS } from '@waterpulse/ui';
import { STRINGS } from '../strings';
import type { Backend, ConfigPatch, SaveOutcome, SessionData } from './backend';
import { previewFromState, summaryFromState } from './local';

const ALL_STRINGS: Record<string, Localized> = { ...UI_STRINGS, ...STRINGS };

export type BackendMode = 'cloud' | 'local-preview' | 'loading' | 'error';

interface AppContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  theme: Theme;
  setTheme: (t: Theme) => void;
  t: (key: string) => string;
  backendMode: BackendMode;
  backendReason?: string;
  backend: Backend | null;
  session: SessionData | null;
  busy: boolean;
  error: string | null;
  online: boolean;
  setError: (e: string | null) => void;
  reloadSession: () => Promise<void>;
  applyConfig: (patch: ConfigPatch) => Promise<SessionData>;
  savePlan: (key: string, revision: number) => Promise<SaveOutcome>;
  resetDemo: () => Promise<void>;
  deleteDemo: () => Promise<void>;
  preview: () => ReturnType<typeof previewFromState>;
  summarizeState: () => ReturnType<typeof summaryFromState> | null;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('AppContext missing');
  return ctx;
}

export function AppProvider({
  lang: initialLang,
  theme: initialTheme,
  backend,
  mode,
  reason,
  initialSession,
  children,
}: {
  lang: Lang;
  theme: Theme;
  backend: Backend | null;
  mode: BackendMode;
  reason?: string;
  initialSession: SessionData | null;
  children: React.ReactNode;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const [theme, setThemeState] = useState<Theme>(initialTheme);
  const [session, setSession] = useState<SessionData | null>(initialSession);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => backend?.subscribe?.(() => {
    void backend.refresh().then(setSession).catch(() => setError('NETWORK'));
  }), [backend]);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    storeLang(l);
  };
  const setTheme = (t: Theme) => {
    setThemeState(t);
    storeTheme(t);
  };
  const t = (key: string) => translate(lang, ALL_STRINGS, key);

  const reloadSession = async () => {
    if (!backend) return;
    setBusy(true);
    try {
      const fresh = await backend.refresh();
      setSession(fresh);
      setError(null);
    } catch (e) {
      setError((e as Error).message || 'ERROR');
    } finally {
      setBusy(false);
    }
  };

  const applyConfig = async (patch: ConfigPatch) => {
    if (!backend) throw new Error('NO_BACKEND');
    const fresh = await backend.updateConfig(patch);
    setSession(fresh);
    return fresh;
  };

  const savePlan = async (key: string, revision: number) => {
    if (!backend) throw new Error('NO_BACKEND');
    return backend.save(key, revision);
  };

  const resetDemo = async () => {
    if (!backend) return;
    setBusy(true);
    try {
      const fresh = await backend.resetDemo();
      setSession(fresh);
      setError(null);
    } catch (e) {
      setError((e as Error).message || 'ERROR');
    } finally {
      setBusy(false);
    }
  };

  const deleteDemo = async () => {
    if (!backend) return;
    setBusy(true);
    try {
      await backend.deleteDemo();
      setSession(null);
      setError(null);
    } catch (e) {
      setError((e as Error).message || 'ERROR');
    } finally {
      setBusy(false);
    }
  };

  const value = useMemo<AppContextValue>(
    () => ({
      lang,
      setLang,
      theme,
      setTheme,
      t,
      backendMode: mode,
      backendReason: reason,
      backend,
      session,
      busy,
      error,
      online,
      setError,
      reloadSession,
      applyConfig,
      savePlan,
      resetDemo,
      deleteDemo,
      preview: () => (session ? previewFromState(session.state) : { ok: false, blockers: ['SESSION_UNAVAILABLE'] }),
      summarizeState: () => (session ? summaryFromState(session.state) : null),
    }),
    [lang, theme, session, busy, error, online, mode, reason, backend],
  );
  const _ = t;
  void _;

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function initialLangValue(): Lang {
  return detectLang();
}

export function initialThemeValue(): Theme {
  return detectTheme();
}
