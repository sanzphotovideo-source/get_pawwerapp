import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { Readable } from 'node:stream';
import sandbox from '../api/sandbox.js';
import model from '../model.js';

const original = process.env.VERCEL_ENV;
afterEach(() => {
  if (original == null) delete process.env.VERCEL_ENV;
  else process.env.VERCEL_ENV = original;
});

const answers = {
  giro: 'restaurante', canal: 'wa', responsable: 'yo', tiempo: 'horas',
  senales: ['irregular'], satisfaccion: '3', intentos: 'manual', auditoria: ['google'],
  control: 'veto', equipo: 'solo', presupuesto: 'medio', precio: 'ok', plazo: 'mes'
};
const lead = (extra = {}) => ({
  action: 'lead', requestId: randomUUID(), email: 'demo+restaurante@example.com',
  phone: '+52 55 0000 0001', contact: true, marketingEmail: false,
  marketingWhatsApp: false, website: '', answers,
  utm: { utm_source: 'meta', utm_medium: 'paidsocial', utm_campaign: 'PERF-PYME-MEX',
    utm_content: 'CARNITAS-01', utm_term: 'MX-25-54-AMPLIO' }, ...extra
});
const next = ({ plan, ref }, action = 'register', extra = {}) =>
  ({ action, requestId: randomUUID(), plan, ref, ...extra });

// Exercise local HTTP streams and already parsed Vercel requests without network.
async function call(body, options = {}) {
  process.env.VERCEL_ENV = options.env ?? 'preview';
  const req = Readable.from(options.stream ?? []);
  if (!options.stream) req.body = body;
  req.method = options.method || 'POST';
  req.url = options.path || '/api/sandbox';
  req.headers = {
    host: 'review.example', origin: 'https://review.example',
    'content-type': 'application/json; charset=utf-8',
    'x-vercel-forwarded-for': randomUUID(), ...options.headers
  };
  const response = { headers: {},
    setHeader(k, v) { this.headers[k] = v; },
    end(x) { this.body = JSON.parse(x); }
  };
  await sandbox(req, response);
  assert.match(response.headers['Cache-Control'], /no-store/);
  assert.equal(response.headers['Access-Control-Allow-Origin'], undefined);
  if (options.error) {
    assert.deepEqual(response.body, { ok: false, error: options.error });
    assert.equal(response.statusCode, options.status);
  } else {
    assert.equal(response.statusCode, 200, JSON.stringify(response.body));
    assert.equal(response.body.ok, true);
  }
  return response.body;
}

for (const [giro, provider] of [['restaurante', 'paypal'], ['funeraria', 'mercadopago']]) {
  test(giro + ' · only an opaque reference, then a simulated checkout', async () => {
    const input = lead({ email: 'demo+' + giro + '@example.com',
      answers: giro === 'funeraria'
        ? { ...answers, giro, equipo: '4-5', responsable: 'nadie' } : answers,
      marketingWhatsApp: giro === 'funeraria',
      utm: { ...lead().utm, utm_content: giro === 'funeraria' ? 'FUNERARIA-01' : 'CARNITAS-01' } });
    const a = await call(input);
    assert.equal(a.plan, giro === 'funeraria' ? 'pro' : 'starter');
    assert.equal(model.diagnose(input.answers).focus, giro === 'funeraria' ? 'cobertura' : 'rapidez');
    assert.match(a.ref, /^[\w-]{43}\.[\w-]{43}$/);
    assert.deepEqual(Object.keys(a).sort(), ['ok', 'plan', 'ref']);
    assert.deepEqual(await call(input), a);
    await call({ ...input, marketingEmail: true }, { status: 409, error: 'conflict' });
    await call(next(a, 'checkout', { provider }), { status: 409, error: 'conflict' });
    await call(next(a, 'register', { plan: 'other' }), { status: 409, error: 'plan' });
    const registration = next(a);
    const [b, retry] = await Promise.all([call(registration), call(registration)]);
    assert.deepEqual(retry, b);
    assert.notEqual(a.ref, b.ref);
    await call(next(a), { status: 409, error: 'conflict' });
    await call(next(b, 'checkout', { provider: 'invalid' }), { status: 400, error: 'invalid' });
    await call(next(b, 'checkout', { plan: 'other', provider }), { status: 409, error: 'plan' });
    const final = next(b, 'checkout', { provider });
    const c = await call(final);
    assert.deepEqual(c, { ok: true, plan: a.plan, provider });
    assert.deepEqual(await call(final), c);
    await call(next(b, 'checkout', { provider }), { status: 409, error: 'conflict' });
  });
}

test('Organic traffic works, unsafe attribution and agency checkout do not', async () => {
  const input = lead();
  delete input.utm;
  await call(input);
  await call(lead({ utm: {} }));
  for (const utm of [null, [], { utm_term: 'demo@example.com' }, { utm_campaign: { bad: true } }]) {
    await call(lead({ utm }), { status: 400, error: 'invalid' });
  }
  const large = await call(lead({ answers: { ...answers, equipo: '51+' } }));
  assert.equal(large.plan, 'agency');
  await call(next(large), { status: 409, error: 'sales_only' });
});

test('Rejects real-world contacts, malformed consent and bot submissions', async () => {
  for (const [patch, error] of [
    [{ email: 'test@example.org' }, 'fixture_only'], [{ email: 'a..b@example.com' }, 'fixture_only'],
    [{ phone: '5500000' }, 'fixture_only'], [{ phone: '55 0000 1020' }, 'fixture_only'],
    [{ contact: false }, 'consent'], [{ marketingEmail: 0 }, 'consent'],
    [{ marketingWhatsApp: '1' }, 'consent'], [{ website: 'filled' }, 'invalid'],
    [{ requestId: 'short' }, 'invalid'], [{ customer_id: 'bad' }, 'invalid'],
    [{ plan: 'enterprise' }, 'invalid'], [{ answers: { ...answers, giro: 'bad' } }, 'answers'],
    [{ answers: {} }, 'answers'], [{ utm: { email: 'demo@example.com' } }, 'invalid']
  ]) await call(lead(patch), { status: 400, error });
});

test('Production is unavailable and only same-origin JSON POST is allowed', async () => {
  const local = { host: '127.0.0.1:4173', origin: 'http://127.0.0.1:4173' };
  await call(lead(), { env: 'production', headers: local, status: 404, error: 'not_found' });
  await call(lead(), { env: '', status: 404, error: 'not_found' });
  await call(lead(), { env: 'development', headers: local });
  await call(lead(), { method: 'GET', status: 405, error: 'method' });
  await call(lead(), { path: '/api/sandbox?ref=bad', status: 400, error: 'invalid' });
  for (const headers of [{ origin: '' }, { origin: 'https://example.org' }, { 'sec-fetch-site': 'cross-site' }]) {
    await call(lead(), { headers, status: 403, error: 'forbidden' });
  }
  await call(lead(), { headers: { 'content-type': 'text/plain' }, status: 415, error: 'content_type' });
  await call('{}', { headers: { 'content-length': '9000' }, status: 413, error: 'too_large' });
  await call(lead({ phone: 'x'.repeat(9000) }), { status: 413, error: 'too_large' });
  await call(null, { stream: ['x'.repeat(4096), 'x'.repeat(4097)], status: 413, error: 'too_large' });
  await call('bad-json', { status: 400, error: 'invalid' });
  await call('null', { status: 400, error: 'invalid' });
  const raw = JSON.stringify(lead());
  await call(null, { env: '', headers: local, stream: [raw.slice(0, 23), Buffer.from(raw.slice(23))] });
});

test('Rejects tampered, cross-origin and expired references', async t => {
  const first = await call(lead());
  const changed = first.ref.slice(0, -1) + (first.ref.endsWith('a') ? 'b' : 'a');
  await call(next(first, 'register', { ref: changed }), { status: 410, error: 'expired_ref' });
  await call(next(first), { headers: { host: 'alt.example', origin: 'https://alt.example' },
    status: 410, error: 'expired_ref' });
  const later = Date.now() + 16 * 60_000;
  t.mock.method(Date, 'now', () => later);
  await call(next(first), { status: 410, error: 'expired_ref' });
});

test('Rate limit is bounded per request source and recovers', async t => {
  const headers = { 'x-vercel-forwarded-for': '192.0.2.15' };
  const body = lead();
  for (let i = 0; i < 48; i++) await call(body, { headers });
  await call(body, { headers, status: 429, error: 'rate_limit' });
  await call(body, { headers: { 'x-vercel-forwarded-for': '192.0.2.16' } });
  const later = Date.now() + 61_000;
  t.mock.method(Date, 'now', () => later);
  await call(body, { headers });
});
