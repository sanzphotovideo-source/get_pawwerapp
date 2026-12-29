// Isolated preview only. There are no customer, billing, email or analytics calls.
const { createHmac, randomBytes, timingSafeEqual } = require('node:crypto');
const { validAnswers, recommend, cleanUtm, plans } = require('../model.js');

const MAX_BODY = 8192;
const TTL = 15 * 60_000;
const fields = {
  lead: ['email', 'phone', 'contact', 'marketingEmail', 'marketingWhatsApp', 'answers', 'utm', 'website'],
  register: ['ref', 'plan'],
  checkout: ['ref', 'plan', 'provider']
};

// In-memory state is deliberately disposable. A cold start expires all references.
// Only keyed digests, stage, plan and timeout are retained. Never save raw payloads.
const key = randomBytes(32);
const digest = (...input) => createHmac('sha256', key).update(JSON.stringify(input)).digest('base64url');
const rates = new Map();
const receipts = new Map();

function consumeQuota(req, now) {
  for (const store of [rates, receipts]) {
    for (const [id, item] of store) if (item.until <= now) store.delete(id);
  }
  const source = (process.env.VERCEL_ENV === 'preview' && req.headers['x-vercel-forwarded-for'])
    || req.socket?.remoteAddress || 'local';
  const id = digest('quota', source);
  if (!rates.has(id)) {
    if (rates.size >= 1024) return false;
    rates.set(id, { count: 0, until: now + 60_000 });
  }
  return ++rates.get(id).count <= 48;
}

function record(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

async function readBody(req) {
  // Vercel may supply a parsed body, the local server supplies a Node stream.
  let data = req.body;
  if (data === undefined) {
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += Buffer.byteLength(chunk);
      if (size > MAX_BODY) return undefined;
      chunks.push(Buffer.from(chunk));
    }
    data = Buffer.concat(chunks);
  }
  const raw = Buffer.isBuffer(data) ? data.toString('utf8')
    : typeof data === 'string' ? data : JSON.stringify(data);
  return Buffer.byteLength(raw) > MAX_BODY ? undefined : JSON.parse(raw);
}

function fixtureOnly(email, phone) {
  return typeof email === 'string' && email.length <= 76
    && /^[a-z0-9]+(?:[._+-][a-z0-9]+)*@example\.com$/i.test(email)
    && typeof phone === 'string' && phone.length <= 24
    && /^(?:\+?52)?55000000\d{2}$/.test(phone.replace(/[ ()-]/g, ''));
}

function signature(id, entry) {
  return digest('ref', id, entry.action, entry.plan, entry.until, entry.fingerprint);
}

function findParent(origin, ref, now) {
  if (typeof ref !== 'string' || !/^[\w-]{43}\.[\w-]{43}$/.test(ref)) return null;
  const [id, mac] = ref.split('.');
  const item = receipts.get(id);
  if (!item || item.origin !== origin || now >= item.until) return null;
  return timingSafeEqual(Buffer.from(mac), Buffer.from(signature(id, item))) ? item : null;
}

module.exports = async function sandbox(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const send = (status, obj) => { res.statusCode = status; res.end(JSON.stringify(obj)); };
  const fail = (status, error) => send(status, { ok: false, error });
  const { host, origin } = req.headers;
  const preview = process.env.VERCEL_ENV === 'preview';
  const local = (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'development')
    && /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/.test(host);
  if (!preview && !local) return fail(404, 'not_found');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return fail(405, 'method');
  }
  if (!host || origin !== (preview ? 'https://' : 'http://') + host ||
      (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')) {
    return fail(403, 'forbidden');
  }
  if (req.url?.includes('?')) return fail(400, 'invalid');
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'])) {
    return fail(415, 'content_type');
  }
  if (Number(req.headers['content-length']) > MAX_BODY) return fail(413, 'too_large');
  if (!consumeQuota(req, Date.now())) return fail(429, 'rate_limit');
  let body;
  try { body = await readBody(req); } catch { return fail(400, 'invalid'); }
  if (body === undefined) return fail(413, 'too_large');
  if (!record(body) || typeof body.action !== 'string' || !Object.hasOwn(fields, body.action) ||
      typeof body.requestId !== 'string' || !/^[a-z0-9_-]{16,80}$/i.test(body.requestId)) {
    return fail(400, 'invalid');
  }
  const { action, requestId } = body;
  const allowed = ['action', 'requestId', ...fields[action]];
  if (Object.keys(body).some(k => !allowed.includes(k))) return fail(400, 'invalid');

  // No await between idempotency check, single-use transition and receipt recording.
  const now = Date.now();
  const id = digest('request', origin, requestId);
  const fingerprint = digest('body', allowed.map(k => body[k]));
  const existing = receipts.get(id);
  if (existing && existing.until > now) {
    return existing.fingerprint === fingerprint
      ? send(200, existing.reply) : fail(409, 'conflict');
  }
  if (receipts.size >= 2048) return fail(429, 'rate_limit');
  let parent, plan;
  if (action === 'lead') {
    if (body.website !== '') return fail(400, 'invalid');
    if (body.contact !== true || typeof body.marketingEmail !== 'boolean' ||
        typeof body.marketingWhatsApp !== 'boolean') return fail(400, 'consent');
    if (!fixtureOnly(body.email, body.phone)) return fail(400, 'fixture_only');
    if (!record(body.answers) || !validAnswers(body.answers)) return fail(400, 'answers');
    const { utm = {} } = body;
    if (!record(utm)) return fail(400, 'invalid');
    const clean = cleanUtm(utm);
    if (Object.keys(utm).some(k => !Object.hasOwn(clean, k) || clean[k] !== utm[k])) {
      return fail(400, 'invalid');
    }
    plan = recommend(body.answers);
    if (!Object.hasOwn(plans, plan)) return fail(400, 'plan');
  } else {
    parent = findParent(origin, body.ref, now);
    if (!parent) return fail(410, 'expired_ref');
    if (parent.used || parent.action !== (action === 'register' ? 'lead' : 'register')) {
      return fail(409, 'conflict');
    }
    plan = parent.plan;
    if (plan !== body.plan) return fail(409, 'plan');
    if (!plans[plan].usd) return fail(409, 'sales_only');
    if (action === 'checkout' && !['mercadopago', 'paypal'].includes(body.provider)) {
      return fail(400, 'invalid');
    }
  }
  const receipt = { origin, action, plan, fingerprint, until: parent?.until ?? now + TTL };
  receipt.reply = action === 'checkout'
    ? { ok: true, plan, provider: body.provider }
    : { ok: true, plan, ref: id + '.' + signature(id, receipt) };
  if (parent) parent.used = true;
  receipts.set(id, receipt);
  return send(200, receipt.reply);
};
