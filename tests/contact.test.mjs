import test from 'node:test';
import assert from 'node:assert/strict';
import { DRAFT_TTL, formatBrief, handoffLinks, normalizeBrief, restoreDraft, validateBrief } from '../src/lib/contact-brief.mjs';
import { deliverContactEmail } from '../src/lib/contact-email.mjs';

const brief = { name: 'Test Visitor', email: 'visitor@example.com', phone: '+977 9800000000', company: 'Test & Co', service: 'web', budget: 'base-50k', message: 'A website with a product catalogue.\nIncludes a contact form.' };
const id = '11d2801d-14dd-4d41-8ae4-123456789abc';
const env = { RESEND_API_KEY: 'test-key', CONTACT_EMAIL_FROM: 'CodeVerse <test@example.com>' };

test('normalization only accepts known string fields', () => {
  assert.equal(normalizeBrief({ ...brief, name: ' Test Visitor ', read: true }).name, brief.name);
  assert.equal(normalizeBrief({ email: 123 }).email, '');
  assert.equal('read' in normalizeBrief({ read: true }), false);
  assert.equal(validateBrief(brief).valid, true);
});
test('validation rejects malformed contacts, header injection and invalid options', () => {
  for (const patch of [{ email: 'invalid' }, { name: 'Name\r\nInjected' }, { message: 'short' }, { service: 'unknown' }, { budget: 'unknown' }, { company: 'x'.repeat(161) }]) assert.equal(validateBrief({ ...brief, ...patch }).valid, false);
  assert.equal(validateBrief(null).valid, false);
});
test('WhatsApp and email carry every brief field including special characters', () => {
  const links = handoffLinks(brief, id);
  assert.equal(new URL(links.whatsapp).searchParams.get('text'), formatBrief(brief, id));
  assert.equal(new URL(links.email).searchParams.get('body'), formatBrief(brief, id));
  for (const value of [brief.name, brief.email, brief.phone, brief.company, brief.message, 'Web Development', 'NPR 50K', id]) assert.ok(formatBrief(brief, id).includes(value));
});
test('draft recovery restores receipt, rejects stale, future and malformed storage', () => {
  const now = 1000000000;
  const draft = { data: brief, step: 2, submissionId: id, receipt: { id, emailStatus: 'sent' }, updatedAt: now };
  assert.deepEqual(restoreDraft(JSON.stringify(draft), now).receipt, draft.receipt);
  assert.equal(restoreDraft(JSON.stringify(draft), now + DRAFT_TTL + 1), null);
  assert.equal(restoreDraft(JSON.stringify(draft), now - 1), null);
  assert.equal(restoreDraft('{broken', now), null);
  assert.equal(restoreDraft(JSON.stringify({ ...draft, receipt: { id: 'other', emailStatus: 'sent' } }), now).receipt, null);
});
test('missing email configuration never calls the provider', async () => {
  const result = await deliverContactEmail(brief, id, { env: {}, fetcher: () => assert.fail('Must not send') });
  assert.equal(result.status, 'unavailable');
});
test('provider receives fixed recipient, full text, reply-to and stable retry key', async () => {
  const requests = [];
  const fetcher = async (url, options) => { requests.push({ url, ...options }); return { ok: true, json: async () => ({ id: 'provider-id' }) }; };
  assert.equal((await deliverContactEmail(brief, id, { env, fetcher })).status, 'sent');
  await deliverContactEmail(brief, id, { env, fetcher });
  assert.equal(requests[0].headers['Idempotency-Key'], requests[1].headers['Idempotency-Key']);
  const payload = JSON.parse(requests[0].body);
  assert.deepEqual(payload.to, ['codeversebuild@gmail.com']);
  assert.equal(payload.reply_to, brief.email);
  assert.equal(payload.text, formatBrief(brief, id));
});
test('rejections, broken responses and timeouts never report sent', async () => {
  for (const fetcher of [async () => ({ ok: false }), async () => ({ ok: true, json: async () => ({}) }), async () => { throw new Error('Timeout'); }]) assert.equal((await deliverContactEmail(brief, id, { env, fetcher })).status, 'failed');
});
