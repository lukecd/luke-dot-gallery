import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

const transpile = (path) => ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const cors = {};
runInNewContext(transpile('../mailing-signup-origins.ts'), { exports: cors, URL, Headers });
const source = transpile('../../app/api/contact/catch-the-light/route.ts');
const version = 'catch-the-light-creator-updates-v1';
function route({ fail = false, acknowledge = true, environment = 'production' } = {}) {
  const exports = {}, calls = [];
  runInNewContext(source, { exports, URL, Response, Headers, Uint8Array, TextDecoder, AbortSignal, process: { env: { NODE_ENV: environment } }, require(id) {
    if (id === 'next/server') return { NextResponse: Response };
    if (id === '@/admin-lib/mailing-signup-origins') return cors;
    if (id === '@/admin-lib/supabase/service') return { createSupabaseServiceClient: () => ({ rpc(name, value) {
      calls.push({ name, value });
      return { abortSignal: async () => ({ error: fail ? new Error('private database details') : null, data: acknowledge ? { messageSaved: !!value.p_message, subscribed: value.p_subscribe } : null }) };
    } }) };
    throw Error(`Unexpected import ${id}`);
  } });
  return { ...exports, calls };
}
const input = { name: '', email: 'Person@Example.invalid', message: 'A question', consent: false, website: '' };
const request = (body = input, origin = 'https://www.catchthelightapp.com', headers = {}) => new Request('https://luke.gallery/api/contact/catch-the-light', { method: 'POST', headers: { origin, 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });

test('accepts message-only, signup-only and both without inferring consent', async () => {
  for (const body of [input, { ...input, message: '', consent: true, consentVersion: version }, { ...input, consent: true, consentVersion: version }]) {
    const { POST, calls } = route(); const result = await POST(request(body));
    assert.equal(result.status, 200);
    assert.deepEqual(await result.json(), { ok: true, messageSaved: !!body.message, subscribed: body.consent });
    assert.equal(calls.length, 1);assert.equal(calls[0].name, 'desk_submit_catch_the_light_contact');
    assert.equal(calls[0].value.p_email, 'person@example.invalid');
    assert.equal(calls[0].value.p_subscribe, body.consent);
    assert.equal(calls[0].value.p_consent_version, body.consent ? version : null);
  }
});
test('rejects empty choices, stale/missing consent, forged types, bots and invalid fields without persistence', async () => {
  for (const body of [null, [], { ...input, message: '' }, { ...input, consent: true }, { ...input, consent: true, consentVersion: 'stale' }, { ...input, consent: 'false' }, { ...input, consent: 'true' }, { ...input, email: 'bad' }, { ...input, name: 'a'.repeat(101) }, { ...input, message: 'a'.repeat(5001) }, { ...input, message: 12 }, { ...input, website: 'bot.invalid' }]) {
    const { POST, calls } = route();assert.ok((await POST(request(body))).status >= 400);assert.equal(calls.length, 0);
  }
});
test('body limits count actual bytes, allow multilingual text and reject malformed JSON/content types', async () => {
  const { POST, calls } = route();
  assert.equal((await POST(request({ ...input, message: '你'.repeat(5000) }))).status, 200);
  assert.equal((await POST(request(input, undefined, { 'content-type': 'text/plain' }))).status, 415);
  assert.equal((await POST(new Request('https://luke.gallery/api/contact/catch-the-light', { method: 'POST', headers: { origin: 'https://catchthelightapp.com', 'content-type': 'application/json' }, body: '{' }))).status, 400);
  const stream = new ReadableStream({ start(controller) { controller.enqueue(new Uint8Array(33000));controller.close(); } });
  const oversized = new Request('https://luke.gallery/api/contact/catch-the-light', { method: 'POST', headers: { origin: 'https://catchthelightapp.com', 'content-type': 'application/json' }, duplex: 'half', body: stream });
  assert.equal((await POST(oversized)).status, 413);assert.equal(calls.length, 1);
});
test('allows exact production origins and development-only localhost, with no wildcard previews', async () => {
  for (const origin of ['https://catchthelightapp.com', 'https://www.catchthelightapp.com', 'https://catchthelight-omega.vercel.app']) assert.equal((await route().POST(request(input, origin))).status, 200);
  for (const origin of ['https://catchthelightapp.com.evil.invalid', 'https://preview.vercel.app', 'http://localhost:3008']) assert.equal((await route().POST(request(input, origin))).status, 403);
  assert.equal((await route({ environment: 'development' }).POST(request(input, 'http://localhost:3008'))).status, 200);
  const noOrigin = request();noOrigin.headers.delete('origin');assert.equal((await route().POST(noOrigin)).status, 403);
});
test('preflight allows only POST and content-type from approved sites', async () => {
  const req = (method = 'POST', headers = 'content-type') => new Request('https://luke.gallery/api/contact/catch-the-light', { method: 'OPTIONS', headers: { origin: 'https://catchthelightapp.com', 'access-control-request-method': method, 'access-control-request-headers': headers } });
  const { OPTIONS } = route();const result = await OPTIONS(req());assert.equal(result.status, 204);
  assert.equal(result.headers.get('access-control-allow-origin'), 'https://catchthelightapp.com');
  assert.equal(result.headers.get('access-control-allow-credentials'), null);
  assert.equal((await OPTIONS(req('DELETE'))).status, 403);assert.equal((await OPTIONS(req('POST', 'authorization'))).status, 403);
});
test('database failures or missing acknowledgements never report success or leak internals', async () => {
  for (const options of [{ fail: true }, { acknowledge: false }]) {
    const result = await route(options).POST(request());assert.equal(result.status, 503);
    const text = await result.text();assert.ok(!text.includes('private database details'));assert.ok(!text.includes('"ok":true'));
  }
});
