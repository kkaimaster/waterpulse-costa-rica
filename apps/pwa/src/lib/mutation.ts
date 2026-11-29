import { useRef, useState } from 'react';
import { useApp } from './store';

export function useMutation() {
  const { backend, reloadSession } = useApp();
  const [busy,setBusy]=useState(false),[message,setMessage]=useState('');
  const pending=useRef<{signature:string;key:string}|null>(null);
  async function run(action:string,payload:Record<string,unknown>,edit?:'stock'|'zone'|'tank') {
    if(!backend||busy)return;
    const signature=JSON.stringify({action,payload});
    if(pending.current?.signature!==signature)pending.current={signature,key:crypto.randomUUID()};
    setBusy(true);setMessage('');
    try {
      if(edit)await backend.edit(edit,payload);else await backend.action(action,payload,pending.current.key);
      pending.current=null;
      await reloadSession();
      setMessage('Saved to your sample database / Guardado en su base de ejemplo.');
    } catch(e) {setMessage(`Could not save; inputs retained. Retry or refresh / No se guardó; se conservan los datos. Reintente o actualice. (${(e as Error).message})`);}
    finally {setBusy(false);}
  }
  return {run,busy,message};
}
