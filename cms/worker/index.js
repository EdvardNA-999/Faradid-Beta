/**
 * FARADID Single Cloudflare Worker
 *
 * Serves:
 *   1. GitHub OAuth endpoints (/auth, /callback) adapted from sveltia-cms-auth
 *      with strict ALLOWED_DOMAINS validation, __Host- CSRF state cookie,
 *      constant-time comparison, exact-origin postMessage, and nonce CSP.
 *   2. Static Sveltia CMS admin files from ./cms/admin via env.ASSETS with
 *      strict security headers on every response.
 *
 * Environment bindings:
 *   - env.ASSETS                (Workers Static Assets binding for ./cms/admin)
 *   - env.ALLOWED_DOMAINS       (comma-separated exact hostnames, e.g. cms.example.org)
 *   - env.GITHUB_CLIENT_ID      (Cloudflare Worker secret or var)
 *   - env.GITHUB_CLIENT_SECRET  (Cloudflare Worker secret ONLY — never commit)
 *   - env.GITHUB_HOSTNAME       (optional, default "github.com")
 */

const STATE_COOKIE = '__Host-faradid_oauth_state';
const STATE_MAX_AGE_SECONDS = 600;

const ADMIN_CSP = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://avatars.githubusercontent.com https://raw.githubusercontent.com https://github.com",
  "font-src 'self' data:",
  "connect-src 'self' https://api.github.com https://github.com",
  "frame-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

function parseAllowedDomains(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return [];
  return raw
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .filter((entry) => entry && entry !== '*' && !entry.includes('/'));
}

function isHostAllowed(hostname, allowedDomains) {
  const host = String(hostname || '').toLowerCase();
  if (!host || allowedDomains.length === 0) return false;
  return allowedDomains.includes(host);
}

function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = val;
  }
  return out;
}

function randomHex(byteLength) {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const enc = new TextEncoder();
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  if (ab.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < ab.length; i++) {
    diff |= ab[i] ^ bb[i];
  }
  return diff === 0;
}

function baseSecurityHeaders(headers) {
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'no-referrer');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  headers.set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
}

function safeJsonForScript(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}

function htmlErrorResponse(message, status = 400) {
  const headers = new Headers({
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Security-Policy':
      "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
  });
  baseSecurityHeaders(headers);
  const escaped = String(message)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return new Response(
    `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>خطای احراز هویت</title></head><body style="font-family:sans-serif;padding:2rem;text-align:center;background:#faf6ed;color:#29483d;"><h1>احراز هویت انجام نشد</h1><p>${escaped}</p></body></html>`,
    { status, headers }
  );
}

function renderCallbackPage({ status, content, provider, expectedOrigin, clearCookie }) {
  const nonce = randomHex(16);
  const csp = [
    "default-src 'none'",
    `script-src 'nonce-${nonce}'`,
    "style-src 'unsafe-inline'",
    "frame-ancestors 'none'",
    "base-uri 'none'",
  ].join('; ');

  const headers = new Headers({
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Security-Policy': csp,
  });
  baseSecurityHeaders(headers);
  if (clearCookie) {
    headers.append(
      'Set-Cookie',
      `${STATE_COOKIE}=; Path=/callback; HttpOnly; Secure; SameSite=Lax; Max-Age=0`
    );
  }

  const payload = safeJsonForScript(
    `authorization:${provider}:${status}:${JSON.stringify(content)}`
  );
  const targetOriginJson = safeJsonForScript(expectedOrigin);
  const providerJson = safeJsonForScript(provider);

  const html = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8">
  <title>اتصال به تحریریهٔ فرادید</title>
</head>
<body style="font-family:sans-serif;padding:2rem;text-align:center;background:#faf6ed;color:#29483d;">
  <p>${status === 'success' ? 'ورود با موفقیت انجام شد. در حال بازگشت به پنل تحریریه...' : 'ورود با خطا مواجه شد.'}</p>
  <script nonce="${nonce}">
    (function () {
      var expectedOrigin = ${targetOriginJson};
      var provider = ${providerJson};
      var message = ${payload};
      if (!window.opener) {
        return;
      }
      function receiveMessage(event) {
        if (event.origin !== expectedOrigin) {
          return;
        }
        window.removeEventListener('message', receiveMessage, false);
        window.opener.postMessage(message, expectedOrigin);
        window.close();
      }
      window.addEventListener('message', receiveMessage, false);
      window.opener.postMessage('authorizing:' + provider, expectedOrigin);
    })();
  </script>
</body>
</html>`;

  return new Response(html, { status: 200, headers });
}

function handleAuth(request, url, env) {
  if (request.method !== 'GET') {
    return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET' } });
  }

  const allowedDomains = parseAllowedDomains(env.ALLOWED_DOMAINS);
  if (allowedDomains.length === 0) {
    return htmlErrorResponse('تنظیم ALLOWED_DOMAINS در Worker انجام نشده است.', 500);
  }
  if (!isHostAllowed(url.hostname, allowedDomains)) {
    return htmlErrorResponse('این دامنه مجاز به استفاده از سرویس ورود نیست.', 403);
  }

  const clientId = env.GITHUB_CLIENT_ID;
  if (!clientId) {
    return htmlErrorResponse('متغیر GITHUB_CLIENT_ID در Worker تنظیم نشده است.', 500);
  }

  const provider = url.searchParams.get('provider') || 'github';
  if (provider !== 'github') {
    return htmlErrorResponse('تنها ورود با GitHub پشتیبانی می‌شود.', 400);
  }

  const siteId = url.searchParams.get('site_id');
  if (siteId && !isHostAllowed(siteId.replace(/^https?:\/\//, '').split('/')[0], allowedDomains)) {
    return htmlErrorResponse('دامنهٔ درخواستی (site_id) در فهرست مجاز نیست.', 403);
  }

  const githubHost = (env.GITHUB_HOSTNAME || 'github.com').trim();
  const state = randomHex(32);
  const redirectUri = `${url.origin}/callback`;

  // Note: For a private repo with a fine-grained GitHub App, scope is controlled
  // by the App installation (Contents R/W, Pull Requests R/W). For a classic
  // OAuth App, "repo" is required to access a private repository.
  const scope = (env.GITHUB_OAUTH_SCOPE ?? 'repo').trim();

  const authUrl = new URL(`https://${githubHost}/login/oauth/authorize`);
  authUrl.searchParams.set('client_id', clientId);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  if (scope && scope.toLowerCase() !== 'none') {
    authUrl.searchParams.set('scope', scope);
  }
  authUrl.searchParams.set('state', state);

  const headers = new Headers({
    Location: authUrl.toString(),
    'Cache-Control': 'no-store',
  });
  headers.append(
    'Set-Cookie',
    `${STATE_COOKIE}=${state}; Path=/callback; HttpOnly; Secure; SameSite=Lax; Max-Age=${STATE_MAX_AGE_SECONDS}`
  );
  baseSecurityHeaders(headers);

  return new Response(null, { status: 302, headers });
}

async function handleCallback(request, url, env) {
  if (request.method !== 'GET') {
    return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET' } });
  }

  const allowedDomains = parseAllowedDomains(env.ALLOWED_DOMAINS);
  if (allowedDomains.length === 0) {
    return htmlErrorResponse('تنظیم ALLOWED_DOMAINS در Worker انجام نشده است.', 500);
  }
  if (!isHostAllowed(url.hostname, allowedDomains)) {
    return htmlErrorResponse('این دامنه مجاز به دریافت پاسخ احراز هویت نیست.', 403);
  }

  const clientId = env.GITHUB_CLIENT_ID;
  const clientSecret = env.GITHUB_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return htmlErrorResponse('تنظیمات GitHub OAuth در Worker کامل نیست.', 500);
  }

  const expectedOrigin = url.origin;
  const oauthError = url.searchParams.get('error');
  if (oauthError) {
    return renderCallbackPage({
      status: 'error',
      content: { error: oauthError, message: url.searchParams.get('error_description') || 'Authorization denied' },
      provider: 'github',
      expectedOrigin,
      clearCookie: true,
    });
  }

  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookies = parseCookies(request.headers.get('Cookie'));
  const storedState = cookies[STATE_COOKIE];

  if (!code || !state || !storedState || !timingSafeEqual(state, storedState)) {
    return renderCallbackPage({
      status: 'error',
      content: { error: 'invalid_state', message: 'نشست ورود نامعتبر یا منقضی شده است. لطفاً دوباره تلاش کنید.' },
      provider: 'github',
      expectedOrigin,
      clearCookie: true,
    });
  }

  const githubHost = (env.GITHUB_HOSTNAME || 'github.com').trim();
  let tokenData;
  try {
    const tokenResp = await fetch(`https://${githubHost}/login/oauth/access_token`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'User-Agent': 'FARADID-CMS-Auth-Worker',
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: `${url.origin}/callback`,
      }),
    });
    tokenData = await tokenResp.json();
  } catch {
    return renderCallbackPage({
      status: 'error',
      content: { error: 'token_exchange_failed', message: 'برقراری ارتباط با GitHub برای دریافت توکن ناموفق بود.' },
      provider: 'github',
      expectedOrigin,
      clearCookie: true,
    });
  }

  if (!tokenData || !tokenData.access_token) {
    return renderCallbackPage({
      status: 'error',
      content: {
        error: tokenData?.error || 'missing_token',
        message: tokenData?.error_description || 'GitHub توکن دسترسی صادر نکرد.',
      },
      provider: 'github',
      expectedOrigin,
      clearCookie: true,
    });
  }

  return renderCallbackPage({
    status: 'success',
    content: { token: tokenData.access_token, provider: 'github' },
    provider: 'github',
    expectedOrigin,
    clearCookie: true,
  });
}

async function handleStaticAsset(request, url, env) {
  const response = await env.ASSETS.fetch(request);
  const headers = new Headers(response.headers);
  baseSecurityHeaders(headers);
  headers.set('Content-Security-Policy', ADMIN_CSP);

  const p = url.pathname;
  if (p.startsWith('/vendor/') || p.startsWith('/fonts/')) {
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  } else if (p === '/' || p === '/index.html' || p === '/config.yml') {
    headers.set('Cache-Control', 'no-cache');
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    if (pathname === '/auth' || pathname === '/auth/') {
      return handleAuth(request, url, env);
    }

    if (pathname === '/callback' || pathname === '/callback/') {
      return handleCallback(request, url, env);
    }

    return handleStaticAsset(request, url, env);
  },
};
