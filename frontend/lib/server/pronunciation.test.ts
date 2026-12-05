import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { currentUser, database } from './auth';
import { POST } from '../../app/api/v1/student/pronunciation/attempt/route';
import { GET } from '../../app/api/v1/student/pronunciation/words/route';

vi.mock('./auth', () => ({ currentUser: vi.fn(), database: vi.fn() }));
function attempt() {
  const form = new FormData();
  form.append('audio', new Blob(['synthetic-audio'], {type:'audio/webm'}), 'attempt.webm');
  form.append('word', 'mom');
  return new NextRequest('http://localhost/api/v1/student/pronunciation/attempt', {method:'POST', body:form});
}
afterEach(()=>{vi.resetAllMocks();vi.unstubAllEnvs();vi.unstubAllGlobals();});
describe('Pronunciation API safeguards', ()=>{
  it('rejects non-student access to both routes',async()=>{
    vi.mocked(currentUser).mockResolvedValue({id:'test',active_role:'school_admin'} as never);
    expect((await POST(attempt())).status).toBe(403);
    expect((await GET(new NextRequest('http://localhost/api/v1/student/pronunciation/words'))).status).toBe(403);
    expect(database).not.toHaveBeenCalled();
  });
  it('does not generate or store a fabricated score when the model is not configured',async()=>{
    vi.mocked(currentUser).mockResolvedValue({id:'test',active_role:'student'} as never);
    vi.stubEnv('SPEECH_SERVICE_URL','');
    const response=await POST(attempt());
    expect(response.status).toBe(503);
    expect(await response.json()).not.toHaveProperty('score');
    expect(database).not.toHaveBeenCalled();
  });
  it('does not store a score if the speech model fails',async()=>{
    vi.mocked(currentUser).mockResolvedValue({id:'test',active_role:'student'} as never);
    vi.stubEnv('SPEECH_SERVICE_URL','http://speech.test');
    vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response(null,{status:503})));
    const response=await POST(attempt());
    expect(response.status).toBe(503);
    expect(await response.json()).not.toHaveProperty('score');
    expect(database).not.toHaveBeenCalled();
  });
});
