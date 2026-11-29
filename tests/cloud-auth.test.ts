import { beforeEach, describe, expect, it, vi } from 'vitest';

const auth=vi.hoisted(()=>({getSession:vi.fn(),signInAnonymously:vi.fn()}));
vi.mock('@supabase/supabase-js',()=>({createClient:()=>({auth})}));
import { CloudBackend } from '../apps/pwa/src/lib/cloud';

describe('cloud CAPTCHA token plumbing',()=>{
  beforeEach(()=>{
    vi.resetAllMocks();
    auth.getSession.mockResolvedValue({data:{session:null}});
    auth.signInAnonymously.mockResolvedValue({data:{},error:null});
  });
  it('passes the widget response to Supabase in options.captchaToken',async()=>{
    const backend=new CloudBackend('https://example.supabase.co','public-test-key');
    await backend.ensureAuth('synthetic-widget-response');
    expect(auth.signInAnonymously).toHaveBeenCalledExactlyOnceWith({options:{captchaToken:'synthetic-widget-response'}});
  });
  it('does not redeem a challenge when a valid session already exists',async()=>{
    auth.getSession.mockResolvedValue({data:{session:{access_token:'synthetic-session'}}});
    await new CloudBackend('https://example.supabase.co','public-test-key').ensureAuth('synthetic-widget-response');
    expect(auth.signInAnonymously).not.toHaveBeenCalled();
  });
  it('preserves the safe CAPTCHA error code and fails closed',async()=>{
    auth.signInAnonymously.mockResolvedValue({error:{code:'captcha_failed',message:'captcha validation failed'}});
    await expect(new CloudBackend('https://example.supabase.co','public-test-key').ensureAuth('synthetic-widget-response')).rejects.toThrow('captcha_failed');
  });
});
