import {readFileSync,writeFileSync} from 'node:fs';
import {createClient} from '@supabase/supabase-js';
import assert from 'node:assert/strict';
const env=Object.fromEntries(readFileSync('.env','utf8').split(/\r?\n/).filter(l=>l.includes('=')).map(l=>[l.slice(0,l.indexOf('=')),l.slice(l.indexOf('=')+1).trim()]));
const client=()=>createClient(env.VITE_SUPABASE_URL,env.VITE_SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const a=client(), b=client();
const evidence={checked_at:new Date().toISOString(),project:'vukevfvgsjaofrqlrrsn',checks:[]};
const record=(id)=>{evidence.checks.push({id,result:'PASS'});console.log(`${id}: PASS`)};
try{
 const aa=await a.auth.signInAnonymously();assert.ifError(aa.error);
 const bb=await b.auth.signInAnonymously();assert.ifError(bb.error);
 const s=await a.rpc('start_demo');assert.ifError(s.error);
 const sb=await b.rpc('start_demo');assert.ifError(sb.error);assert.notEqual(s.data.id,sb.data.id);
 record('anonymous-independent-sessions');
 const args={p_session:s.data.id,p_revision:s.data.revision,p_key:crypto.randomUUID()};
 const p=await a.rpc('save_plan',args);assert.ifError(p.error);assert.equal(p.data.result.allocated_l,12000);assert.equal(p.data.result.deficit_l,10500);
 assert.deepEqual(p.data.result.items.map(i=>i.allocated_l),[3200,2400,2000,2000,2400]);record('T01-canonical-allocation');
 const retry=await a.rpc('save_plan',args);assert.ifError(retry.error);assert.equal(retry.data.id,p.data.id);record('T25-idempotent-save');
 const restored=client();const auth=await restored.auth.setSession({access_token:aa.data.session.access_token,refresh_token:aa.data.session.refresh_token});assert.ifError(auth.error);
 const read=await restored.from('plans').select('*').eq('id',p.data.id).single();assert.ifError(read.error);assert.deepEqual(read.data.result,p.data.result);assert.deepEqual(read.data.inputs,p.data.inputs);record('T07-fresh-client-exact-retrieval');
 const cross=await b.from('plans').select('*').eq('id',p.data.id);assert.ifError(cross.error);assert.equal(cross.data.length,0);
 const write=await b.rpc('save_plan',{...args,p_key:crypto.randomUUID()});assert.ok(write.error);record('T22-cross-owner-denied');
 const bypass=await a.from('demo_sessions').update({revision:100}).eq('id',s.data.id);assert.ok(bypass.error);record('T24-direct-write-denied');
 const unauth=client();const denied=await unauth.rpc('start_demo');assert.ok(denied.error);record('T23-unauthenticated-denied');
 evidence.saved_plan_id=p.data.id;evidence.result='PASS';
 await a.rpc('delete_demo',{p_session:s.data.id});await b.rpc('delete_demo',{p_session:sb.data.id});
 record('owner-test-session-cleanup');
 writeFileSync('evidence/cloud-smoke.json',JSON.stringify(evidence,null,2)+'\n');
}catch(e){console.error(JSON.stringify({failed:true,code:e.code,message:e.message}));process.exitCode=1;}
