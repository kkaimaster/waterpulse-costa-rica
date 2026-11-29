import { useEffect, useState } from 'react';
import { formatNumber } from '@waterpulse/ui';
import { useApp } from '../lib/store';
import { useMutation } from '../lib/mutation';
import type { SavedPlan } from '../lib/backend';

export function Requests(){
 const {t,lang,session,backend,backendMode,reloadSession}=useApp();
 const {run,busy,message}=useMutation();
 const [plans,setPlans]=useState<SavedPlan[]>([]),[planId,setPlanId]=useState(''),[zone,setZone]=useState('Z01');
 const [view,setView]=useState('operator');
 const en=lang==='en';const label=(a:string,b:string)=>en?a:b;
 useEffect(()=>{void backend?.listPlans().then(setPlans);},[backend,session?.revision]);
 const chosen=plans.find(p=>p.id===planId),item=chosen?.result.items.find(i=>i.zone_id===zone);
 const allowed=backendMode==='cloud';
 const controls=busy||!allowed;
 return <section className="stack"><h1>{t('requests.title')}</h1><p className="notice warn">{label('SIMULATION ONLY. No government message or physical dispatch is sent. Views are simulated; authorization stays with your own sample session.','SOLO SIMULACIÓN. No se envían mensajes al Gobierno ni se despacha agua. Las vistas son simuladas; la autorización corresponde a su propia sesión.')}</p>
 <div className="row"><label>{label('Simulated view','Vista simulada')} <select value={view} onChange={e=>setView(e.target.value)}><option value="operator">{label('Operator','Operador')}</option><option value="authority">{label('Authority (simulated)','Autoridad (simulada)')}</option></select></label><button onClick={()=>void reloadSession()}>{label('Refresh inbox','Actualizar bandeja')}</button></div>
 <p>{label('Updates use same-session Realtime; use Refresh if the channel disconnects.','Se usa Realtime de la misma sesión; actualice si se desconecta.')}</p>
 <form className="surface stack" onSubmit={e=>{e.preventDefault();void run('create_request',{plan_id:planId,zone_id:zone});}}><h2>{label('Request a saved plan deficit','Solicitar el déficit de un plan guardado')}</h2>
 <label>{label('Saved plan','Plan guardado')} <select required value={planId} onChange={e=>setPlanId(e.target.value)}><option value="">{label('Choose a plan','Seleccione un plan')}</option>{plans.map(p=><option key={p.id} value={p.id}>{p.created_at} · {p.id.slice(0,8)}</option>)}</select></label>
 <label>{label('Zone','Zona')} <select value={zone} onChange={e=>setZone(e.target.value)}>{session?.state.zones.map(z=><option key={z.id}>{z.id}</option>)}</select></label><p>{label('Server-derived requested volume','Volumen solicitado calculado por el servidor')}: {formatNumber(item?.deficit_l??null,lang,'L')}</p><button disabled={controls||!item||item.deficit_l<=0}>{label('Create simulated request','Crear solicitud simulada')}</button></form>
 {message&&<p role="status" className="notice">{message}</p>}
 {(session?.state.requests??[]).map(r=><article key={r.id} className="surface stack"><h2>{r.zone_id} · {formatNumber(r.litres,lang,'L')}</h2><p><code>{r.id}</code> · {r.status} {r.origin==='historical_sample_request'&&<strong>{t('requests.historical')}</strong>}</p>
 <div className="row">{r.status==='open'&&<button disabled={controls||view!=='authority'} onClick={()=>void run('transition_request',{id:r.id,status:'acknowledged'})}>{label('Acknowledge','Acusar recibo')}</button>}{r.status==='delivered'&&<button disabled={controls||view!=='authority'} onClick={()=>void run('transition_request',{id:r.id,status:'resolved'})}>{label('Resolve','Resolver')}</button>}{['open','acknowledged','scheduled'].includes(r.status)&&<button disabled={controls} onClick={()=>void run('transition_request',{id:r.id,status:'cancelled'})}>{label('Cancel request','Cancelar solicitud')}</button>}</div>
 {['acknowledged','scheduled'].includes(r.status)&&<form className="row" onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);void run('schedule_delivery',{request_id:r.id,tank_id:String(f.get('tank')),litres:Number(f.get('litres'))});}}><label>{label('Tank','Tanque')} <select name="tank">{session?.state.tanks.filter(t=>t.zone_id===r.zone_id).map(t=><option key={t.id}>{t.id}</option>)}</select></label><label>{label('Litres','Litros')} <input required type="number" name="litres" min="1" max={r.litres} step="1" defaultValue={r.litres}/></label><button disabled={controls||view!=='authority'}>{label('Schedule fictional delivery','Programar entrega ficticia')}</button></form>}
 </article>)}
 <h2>{label('Fictional deliveries — planned litres are excluded from stock','Entregas ficticias — los litros planificados no cuentan como existencias')}</h2>
 {(session?.state.deliveries??[]).map(d=><article className="surface row" key={d.id}><span>{d.id} · {d.tank_id} · {formatNumber(d.litres,lang,'L')} · {d.status}</span>{d.status==='planned'&&<button disabled={controls||view!=='authority'} onClick={()=>void run('confirm_delivery',{id:d.id})}>{label('Confirm sample refill once','Confirmar recarga de ejemplo una vez')}</button>}</article>)}
 {!allowed&&<p className="notice">{t('admin.needsCloud')}</p>}</section>;
}
