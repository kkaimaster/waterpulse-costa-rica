import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { readEnv } from './lib/backend';
import type { Backend, SessionData } from './lib/backend';
import { CloudBackend } from './lib/cloud';
import { LocalPreviewBackend } from './lib/local';
import { AppProvider, initialLangValue, initialThemeValue } from './lib/store';
import { App } from './App';
import '@waterpulse/ui/styles.css';
import './styles.css';

type Boot = { backend: Backend; mode: 'cloud' | 'local-preview'; reason?: string; session: SessionData | null };

async function buildBackend(): Promise<Boot> {
  const env = readEnv();
  if (env.supabaseUrl && env.supabaseKey) {
    const cloud = new CloudBackend(env.supabaseUrl, env.supabaseKey);
    try {
      const session = await cloud.getSession();
      return { backend: cloud, mode: 'cloud', session };
    } catch (e) {
      const msg = String((e as Error).message || e);
      let reason = msg;
      if (/ANONYMOUS_DISABLED/i.test(msg)) reason = 'ANONYMOUS_DISABLED';
      else if (/SCHEMA_MISSING|PGRST205|relid|does not exist/i.test(msg)) reason = 'SCHEMA_MISSING';
      else if (/fetch|network/i.test(msg)) reason = 'NETWORK';
      else if (/AUTH_REQUIRED/i.test(msg)) reason = 'AUTH_REQUIRED';
      const local = new LocalPreviewBackend(reason);
      return { backend: local, mode: 'local-preview', reason, session: await local.getSession() };
    }
  }
  const local = new LocalPreviewBackend('NO_BACKEND_CONFIGURED');
  return { backend: local, mode: 'local-preview', reason: 'NO_BACKEND_CONFIGURED', session: await local.getSession() };
}

const boot = await buildBackend();
const root = document.getElementById('root');
if (!root) throw new Error('#root missing');

createRoot(root).render(
  <StrictMode>
    <BrowserRouter>
      <AppProvider
        lang={initialLangValue()}
        theme={initialThemeValue()}
        backend={boot.backend}
        mode={boot.mode}
        reason={boot.reason}
        initialSession={boot.session}
      >
        <App />
      </AppProvider>
    </BrowserRouter>
  </StrictMode>,
);
