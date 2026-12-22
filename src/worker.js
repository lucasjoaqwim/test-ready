// Pronto pra Prova / Test Ready — versão Cloudflare Workers (static assets).
// Mesmas rotas do server.js (Render/Node continua ao lado, intacto):
//   GET /api/status    -> {oauthConfigured, connected}
//   GET /auth/hevy     -> redirect pro OAuth do Hevy (state em cookie)
//   GET /oauth/callback-> troca code por tokens, sessão em cookie
//   GET /api/workouts  -> {username, workouts} (refresh com rotação)
//   GET /api/logout    -> {ok:true} + apaga o cookie de sessão
//   resto              -> assets estáticos de public/ via env.ASSETS
//
// Worker não tem memória confiável entre requisições, então os tokens da
// sessão vivem num cookie HttpOnly criptografado com AES-GCM (WebCrypto).
// A chave deriva de SESSION_SECRET; sem ele, deriva de HEVY_CLIENT_SECRET.
// Tokens nunca são expostos ao JavaScript do navegador.

const SESSION_COOKIE = 'sid';
const STATE_COOKIE = 'oauth_state';
const SESSION_MAX_AGE = 7 * 24 * 60 * 60; // 7 dias
const STATE_MAX_AGE = 600; // 10 minutos, igual ao server.js

const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers },
  });

const html = (body, status = 200, headers = {}) =>
  new Response(body, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', ...headers },
  });

function parseCookies(request) {
  const out = {};
  for (const part of (request.headers.get('cookie') || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return out;
}

const cookieHeader = (name, value, maxAge) =>
  `${name}=${value}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${maxAge}`;

// ---------- Criptografia dos cookies (AES-GCM via WebCrypto) ----------
const keyCache = new Map();
async function sessionKey(env) {
  const secret = env.SESSION_SECRET || env.HEVY_CLIENT_SECRET || '';
  if (!secret) return null;
  if (!keyCache.has(secret)) {
    const digest = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(`test-ready-session:${secret}`),
    );
    keyCache.set(
      secret,
      await crypto.subtle.importKey('raw', digest, { name: 'AES-GCM' }, false, [
        'encrypt',
        'decrypt',
      ]),
    );
  }
  return keyCache.get(secret);
}

const b64url = (bytes) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');

const unb64url = (s) => {
  const b64 = s.replaceAll('-', '+').replaceAll('_', '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};

async function seal(env, payload) {
  const key = await sessionKey(env);
  if (!key) return null;
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new TextEncoder().encode(JSON.stringify(payload));
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data);
  return `${b64url(iv)}.${b64url(cipher)}`;
}

async function unseal(env, value) {
  if (!value) return null;
  try {
    const key = await sessionKey(env);
    if (!key) return null;
    const [iv, cipher] = value.split('.');
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: unb64url(iv) },
      key,
      unb64url(cipher),
    );
    return JSON.parse(new TextDecoder().decode(plain));
  } catch {
    return null; // cookie adulterado/expirado/chave trocada = sem sessão
  }
}

function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// ---------- Hevy ----------
const oauthConfigured = (env) => Boolean(env.HEVY_CLIENT_ID && env.HEVY_CLIENT_SECRET);
const redirectUri = (env, url) => env.HEVY_REDIRECT_URI || `${url.origin}/oauth/callback`;

async function tokenRequest(env, params) {
  const r = await fetch('https://hevy.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      ...params,
      client_id: env.HEVY_CLIENT_ID,
      client_secret: env.HEVY_CLIENT_SECRET,
    }),
  });
  if (!r.ok) throw new Error(`Hevy token ${r.status}`);
  return r.json();
}

async function allWorkouts(env, session) {
  let refreshed = false;
  if (session.access_expires < Date.now() + 30000 && session.refresh_token) {
    const t = await tokenRequest(env, {
      grant_type: 'refresh_token',
      refresh_token: session.refresh_token,
    });
    // Rotação oficial: cada refresh token vale uma vez; guardar o novo.
    session.access_token = t.access_token;
    session.refresh_token = t.refresh_token;
    session.access_expires = Date.now() + t.expires_in * 1000;
    refreshed = true;
  }
  let page = 1;
  let pages = 1;
  const out = [];
  while (page <= pages && page <= 30) {
    const r = await fetch(`https://api.hevyapp.com/v1/workouts?page=${page}&pageSize=10`, {
      headers: { Authorization: `Bearer ${session.access_token}` },
    });
    if (!r.ok) throw new Error(`Hevy API ${r.status}`);
    const d = await r.json();
    out.push(...(d.workouts || []));
    pages = d.page_count || 1;
    page++;
  }
  return { workouts: out, refreshed };
}

// ---------- Rotas ----------
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cookies = parseCookies(request);
    try {
      if (url.pathname === '/api/status') {
        const session = await unseal(env, cookies[SESSION_COOKIE]);
        return json({ oauthConfigured: oauthConfigured(env), connected: Boolean(session) });
      }

      if (url.pathname === '/auth/hevy') {
        if (!oauthConfigured(env)) {
          return json(
            {
              error:
                'Configure HEVY_CLIENT_ID e HEVY_CLIENT_SECRET no servidor. Use o modo demonstração enquanto isso.',
            },
            503,
          );
        }
        const state = crypto.randomUUID();
        const sealed = await seal(env, { state, exp: Date.now() + STATE_MAX_AGE * 1000 });
        const q = new URLSearchParams({
          client_id: env.HEVY_CLIENT_ID,
          redirect_uri: redirectUri(env, url),
          state,
        });
        return new Response(null, {
          status: 302,
          headers: {
            Location: `https://hevy.com/oauth/authorize?${q}`,
            'Set-Cookie': cookieHeader(STATE_COOKIE, sealed, STATE_MAX_AGE),
          },
        });
      }

      if (url.pathname === '/oauth/callback') {
        const state = url.searchParams.get('state');
        const code = url.searchParams.get('code');
        const saved = await unseal(env, cookies[STATE_COOKIE]);
        const clearState = cookieHeader(STATE_COOKIE, '', 0);
        if (
          !code ||
          !saved ||
          saved.exp < Date.now() ||
          !timingSafeEqual(state || '', saved.state || '')
        ) {
          return html('Estado OAuth inválido ou expirado. <a href="/">Voltar</a>', 400, {
            'Set-Cookie': clearState,
          });
        }
        let t;
        try {
          t = await tokenRequest(env, { grant_type: 'authorization_code', code });
        } catch {
          return html('Não foi possível conectar ao Hevy. <a href="/">Voltar</a>', 502, {
            'Set-Cookie': clearState,
          });
        }
        const sealed = await seal(env, {
          access_token: t.access_token,
          refresh_token: t.refresh_token,
          access_expires: Date.now() + t.expires_in * 1000,
          username: t.username || '',
        });
        const headers = new Headers({ Location: '/?connected=1' });
        headers.append('Set-Cookie', cookieHeader(SESSION_COOKIE, sealed, SESSION_MAX_AGE));
        headers.append('Set-Cookie', clearState);
        return new Response(null, { status: 302, headers });
      }

      if (url.pathname === '/api/workouts') {
        const session = await unseal(env, cookies[SESSION_COOKIE]);
        if (!session) return json({ error: 'Não conectado' }, 401);
        const { workouts, refreshed } = await allWorkouts(env, session);
        const headers = {};
        if (refreshed) {
          // Refresh rotacionou: regravar o cookie com os tokens novos.
          headers['Set-Cookie'] = cookieHeader(
            SESSION_COOKIE,
            await seal(env, session),
            SESSION_MAX_AGE,
          );
        }
        return json({ username: session.username, workouts }, 200, headers);
      }

      if (url.pathname === '/api/logout') {
        return json({ ok: true }, 200, {
          'Set-Cookie': cookieHeader(SESSION_COOKIE, '', 0),
        });
      }

      // Assets estáticos (public/) via binding.
      if (env.ASSETS) return env.ASSETS.fetch(request);
      return json({ error: 'not found' }, 404);
    } catch (e) {
      return json({ error: e.message }, 500);
    }
  },
};
