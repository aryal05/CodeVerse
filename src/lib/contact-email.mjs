import { CONTACT_EMAIL, formatBrief, serviceLabel } from './contact-brief.mjs';

// Provider access stays on the server. The same saved enquiry uses the same
// idempotency key on retries; visitors cannot choose recipients or sender.
export async function deliverContactEmail(brief, id, { env = process.env, fetcher = fetch } = {}) {
  if (!env.RESEND_API_KEY || !env.CONTACT_EMAIL_FROM) return { status: 'unavailable' };
  try {
    const response = await fetcher('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `contact-enquiry/${id}` },
      body: JSON.stringify({ from: env.CONTACT_EMAIL_FROM, to: [CONTACT_EMAIL], reply_to: brief.email, subject: `Project enquiry: ${serviceLabel(brief.service)} — ${brief.name}`, text: formatBrief(brief, id) }),
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) return { status: 'failed' };
    const result = await response.json();
    return result.id ? { status: 'sent' } : { status: 'failed' };
  } catch { return { status: 'failed' }; }
}
