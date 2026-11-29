import { StrictMode, useEffect, useRef, useState } from 'react';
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

type Boot = { backend: Backend; mode: 'cloud' | 'local-preview'; reason?: string; session: SessionData };
type Turnstile = { render:(node:HTMLElement,options:Record<string,unknown>)=>string; remove:(id:string)=>void };
declare global { interface Window { turnstile?:Turnstile } }
const env=readEnv();
const cloud=env.supabaseUrl&&env.supabaseKey ? new CloudBackend(env.supabaseUrl,env.supabaseKey) : null;
const siteKey=import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim();

function Bootstrap(){
 const [boot,setBoot]=useState<Boot|null>(null),[error,setError]=useState(false),[challenge,setChallenge]=useState(false),[busy,setBusy]=useState(true),[attempt,setAttempt]=useState(0);
 const widget=useRef<HTMLDivElement>(null);
 const connecting=useRef(false);
 const [failureCode,setFailureCode]=useState('');
 async function connect(token?:string){
  if(connecting.current)return;connecting.current=true;
  setBusy(true);setError(false);let stage='AUTH';
  try{if(!cloud)throw new Error('NO_BACKEND');await cloud.ensureAuth(token);stage='SESSION';const session=await cloud.getSession();setBoot({backend:cloud,mode:'cloud',session});}
  catch(e){const code=String((e as {code?:string}).code??(e as Error).message);setFailureCode(stage+':'+(/^[A-Z_a-z0-9]{1,60}$/.test(code)?code:'CONNECTION_FAILED'));setError(true);}finally{connecting.current=false;setBusy(false);}
 }
 useEffect(()=>{let active=true;void(async()=>{if(cloud&&await cloud.hasAuth()){if(active)await connect();}else if(siteKey){if(active){setChallenge(true);setBusy(false);}}else if(active)await connect();})();return()=>{active=false;};},[]);
 useEffect(()=>{
  if(!challenge||!widget.current)return;
  let id:string|undefined,cancelled=false;
  const render=()=>{if(cancelled||!widget.current||!window.turnstile)return;id=window.turnstile.render(widget.current,{sitekey:siteKey,callback:(token:string)=>void connect(token),'error-callback':()=>{setError(true);setBusy(false);},'expired-callback':()=>setError(true)});};
  let script=document.querySelector<HTMLScriptElement>('script[data-turnstile]');
  if(window.turnstile)render();else{if(!script){script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.dataset.turnstile='true';script.async=true;document.head.append(script);}script.addEventListener('load',render);}
  return()=>{cancelled=true;script?.removeEventListener('load',render);if(id)window.turnstile?.remove(id);};
 },[challenge,attempt]);
 if(boot)return <BrowserRouter><AppProvider lang={initialLangValue()} theme={initialThemeValue()} backend={boot.backend} mode={boot.mode} reason={boot.reason} initialSession={boot.session}><App/></AppProvider></BrowserRouter>;
 return <main className="page stack"><h1>WaterPulse Costa Rica</h1><p className="notice">SAMPLE / EJEMPLO — Moracia</p><p>{busy?'Connecting to your isolated sample session / Conectando su sesión de ejemplo':'Start a private fictional sample / Iniciar un ejemplo ficticio privado'}</p>{challenge&&<div ref={widget}/>}{error&&<p role="alert" className="notice error">Could not connect. Your existing draft is preserved. / No se pudo conectar. Se conserva su borrador. <code>{failureCode}</code></p>}{!busy&&<button onClick={()=>{if(siteKey){setChallenge(true);setAttempt(n=>n+1);}else void connect();}}>Retry connection / Reintentar conexión</button>}<button disabled={busy} onClick={()=>{const backend=new LocalPreviewBackend('EXPLICIT_LOCAL_PREVIEW');void backend.getSession().then(session=>setBoot({backend,mode:'local-preview',reason:'EXPLICIT_LOCAL_PREVIEW',session}));}}>Explore local sample only (no cloud save) / Explorar solo ejemplo local (sin guardado en la nube)</button></main>;
}
const root=document.getElementById('root');if(!root)throw new Error('Missing application root');
createRoot(root).render(<StrictMode><Bootstrap/></StrictMode>);
