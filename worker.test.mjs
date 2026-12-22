import test from 'node:test';
import assert from 'node:assert';
import worker from './src/worker.js';

const BASE = 'https://test-ready.exemplo.workers.dev';
const assetsMock = {
  fetch: async (request) =>
    new Response(`asset:${new URL(request.url).pathname}`, {
      headers: { 'Content-Type': 'text/html' },
    }),
};
const envBase = { ASSETS: assetsMock };
const envOAuth = {
  ASSETS: assetsMock,
  HEVY_CLIENT_ID: 'client-id-teste',
  HEVY_CLIENT_SECRET: 'client-secret-teste',
  SESSION_SECRET: 'segredo-de-sessao-teste',
};
const call = (path, env, headers = {}) =>
  worker.fetch(new Request(BASE + path, { headers }), env);
const setCookies = (res) =>
  typeof res.headers.getSetCookie === 'function'
    ? res.headers.getSetCookie()
    : [res.headers.get('set-cookie')].filter(Boolean);
const cookiePair = (res, name) => {
  const found = setCookies(res).find((c) => c.startsWith(`${name}=`));
  assert.ok(found, `cookie ${name} presente`);
  return found.split(';')[0];
};

test('worker: status sem OAuth configurado', async () => {
  const res = await call('/api/status', envBase);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { oauthConfigured: false, connected: false });
});

test('worker: /auth/hevy sem OAuth responde 503 como o server.js', async () => {
  const res = await call('/auth/hevy', envBase);
  assert.equal(res.status, 503);
  assert.match((await res.json()).error, /HEVY_CLIENT_ID/);
});

test('worker: /auth/hevy redireciona pro OAuth com state em cookie seguro', async () => {
  const res = await call('/auth/hevy', envOAuth);
  assert.equal(res.status, 302);
  const location = new URL(res.headers.get('location'));
  assert.equal(location.origin + location.pathname, 'https://hevy.com/oauth/authorize');
  assert.equal(location.searchParams.get('client_id'), 'client-id-teste');
  assert.equal(
    location.searchParams.get('redirect_uri'),
    `${BASE}/oauth/callback`,
    'redirect deriva da origem quando HEVY_REDIRECT_URI não está setado',
  );
  assert.ok(location.searchParams.get('state'));
  const cookie = setCookies(res).find((c) => c.startsWith('oauth_state='));
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /Secure/);
  assert.match(cookie, /SameSite=Lax/);
  assert.doesNotMatch(cookie, /client-secret-teste/);
});

test('worker: callback com state inválido é recusado', async () => {
  const auth = await call('/auth/hevy', envOAuth);
  const stateCookie = cookiePair(auth, 'oauth_state');
  const res = await call('/oauth/callback?code=abc&state=errado', envOAuth, {
    cookie: stateCookie,
  });
  assert.equal(res.status, 400);
  assert.match(await res.text(), /Estado OAuth inválido/);
  // Sem cookie de state também recusa.
  const semCookie = await call('/oauth/callback?code=abc&state=qualquer', envOAuth);
  assert.equal(semCookie.status, 400);
});

test('worker: callback válido cria sessão criptografada e workouts usa o cookie', async (t) => {
  const originalFetch = globalThis.fetch;
  const chamadas = [];
  globalThis.fetch = async (url, opts = {}) => {
    chamadas.push(String(url));
    if (String(url) === 'https://hevy.com/api/token') {
      return Response.json({
        access_token: 'access-token-secreto',
        refresh_token: 'refresh-token-secreto',
        expires_in: 3600,
        username: 'joaqwim',
      });
    }
    if (String(url).startsWith('https://api.hevyapp.com/v1/workouts')) {
      assert.equal(opts.headers.Authorization, 'Bearer access-token-secreto');
      return Response.json({ workouts: [{ title: 'Treino A' }], page_count: 1 });
    }
    throw new Error(`fetch inesperado: ${url}`);
  };
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  const auth = await call('/auth/hevy', envOAuth);
  const state = new URL(auth.headers.get('location')).searchParams.get('state');
  const stateCookie = cookiePair(auth, 'oauth_state');

  const callback = await call(`/oauth/callback?code=codigo&state=${state}`, envOAuth, {
    cookie: stateCookie,
  });
  assert.equal(callback.status, 302);
  assert.equal(callback.headers.get('location'), '/?connected=1');
  const sid = cookiePair(callback, 'sid');
  assert.doesNotMatch(sid, /access-token-secreto|refresh-token-secreto/);
  const sidHeader = setCookies(callback).find((c) => c.startsWith('sid='));
  assert.match(sidHeader, /HttpOnly/);
  assert.match(sidHeader, /Secure/);
  assert.match(sidHeader, /SameSite=Lax/);

  const status = await call('/api/status', envOAuth, { cookie: sid });
  assert.deepEqual(await status.json(), { oauthConfigured: true, connected: true });

  const workouts = await call('/api/workouts', envOAuth, { cookie: sid });
  assert.equal(workouts.status, 200);
  assert.deepEqual(await workouts.json(), {
    username: 'joaqwim',
    workouts: [{ title: 'Treino A' }],
  });
  assert.ok(chamadas.some((u) => u.startsWith('https://api.hevyapp.com/v1/workouts')));

  // Cookie adulterado = desconectado, sem vazar nada.
  const adulterado = await call('/api/status', envOAuth, { cookie: `${sid}x` });
  assert.deepEqual(await adulterado.json(), { oauthConfigured: true, connected: false });
  const semSessao = await call('/api/workouts', envOAuth);
  assert.equal(semSessao.status, 401);
});

test('worker: logout apaga o cookie de sessão', async () => {
  const res = await call('/api/logout', envOAuth, { cookie: 'sid=qualquer' });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
  const cookie = setCookies(res).find((c) => c.startsWith('sid='));
  assert.match(cookie, /^sid=;/);
  assert.match(cookie, /Max-Age=0/);
  assert.match(cookie, /HttpOnly/);
});

test('worker: fallback de assets estáticos via env.ASSETS', async () => {
  const home = await call('/', envBase);
  assert.equal(home.status, 200);
  assert.equal(await home.text(), 'asset:/');
  const css = await call('/style.css', envBase);
  assert.equal(await css.text(), 'asset:/style.css');
  const semBinding = await call('/', {});
  assert.equal(semBinding.status, 404);
});
