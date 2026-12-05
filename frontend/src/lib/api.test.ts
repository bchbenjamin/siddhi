import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from './api';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('authentication API errors', () => {
  it('preserves the login endpoint message instead of labelling bad credentials as an expired session', async () => {
    const location = { pathname: '/login', href: '/login', origin: 'https://siddhi.test' };
    vi.stubGlobal('window', { location });
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ detail: 'Invalid email or password' }), {
          status: 401,
          headers: { 'content-type': 'application/json' },
        }),
      ),
    );

    await expect(
      api.post('/auth/login', {
        identifier: 'invalid-user',
        password: 'invalid-password',
        client_mode: 'staff',
      }),
    ).rejects.toMatchObject({ status: 401, detail: 'Invalid email or password' });

    expect(location.href).toBe('/login');
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});

describe('session recovery', () => {
  it('coalesces parallel refresh calls and retries both requests', async () => {
    vi.stubGlobal('window', { location: { pathname: '/staff', origin: 'https://siddhi.test' } });
    const calls = new Map<string, number>();
    const response = (body: object, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
    const fetchMock = vi.fn(async (path: string) => {
      const count = (calls.get(path) ?? 0) + 1;
      calls.set(path, count);
      if (path.endsWith('/auth/refresh')) { await new Promise(resolve => setTimeout(resolve, 5)); return response({ ok: true }); }
      return count === 1 ? response({ detail: 'expired' }, 401) : response({ ok: true });
    });
    vi.stubGlobal('fetch', fetchMock);
    await expect(Promise.all([api.get('/reports/summary'), api.get('/students')])).resolves.toEqual([{ok:true},{ok:true}]);
    expect(calls.get('/api/v1/auth/refresh')).toBe(1);
  });
  it('does not redirect during the initial session check', async () => {
    const location = { pathname:'/staff', href:'/staff', origin:'https://siddhi.test' };
    vi.stubGlobal('window', { location });
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({detail:'Authentication required'}), {status:401,headers:{'content-type':'application/json'}})));
    await expect(api.get('/auth/me')).rejects.toMatchObject({status:401});
    expect(location.href).toBe('/staff');
  });
});
