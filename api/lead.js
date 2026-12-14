// Vercel function: POST /api/lead emails a request from the site's lead forms
// (book a call, site screen, memo, subconsultant one-pager) to Quentin, with
// Reply-To set to the person who asked, so answering is one click.
//
// GET /api/lead tells the page whether sending is switched on. When it isn't
// (RESEND_API_KEY / LEAD_FROM not set for this environment), the form opens a
// prefilled email instead, so no request is ever dropped.
//
// Sends through Resend's REST API (https://resend.com/docs/api-reference/emails/send-email).
// Setup: docs/CHECKOUT.md.

const RESEND = 'https://api.resend.com/emails';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const json = (body, status = 200) => Response.json(body, {
  status,
  headers: { 'Cache-Control': 'no-store' },
});

function config() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.LEAD_FROM?.trim();
  const to = process.env.LEAD_TO?.trim() || 'quentin@prismsiting.com';
  return apiKey && from ? { apiKey, from, to } : null;
}

// One line, no control characters, capped: safe for a subject line.
const line = (v, max) => (typeof v === 'string' ? v.replace(/[\s\p{Cc}]+/gu, ' ').trim().slice(0, max) : '');
const block = (v, max) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').trim().slice(0, max) : '');

export function GET() {
  return json({ enabled: config() !== null });
}

export async function POST(request) {
  const cfg = config();
  if (!cfg) return json({ error: 'not_configured' }, 503);

  let data;
  try {
    data = await request.json();
  } catch {
    return json({ error: 'bad_request' }, 400);
  }

  // Honeypot: hidden from people, filled by bots. Answer as if it worked.
  if (typeof data?.website === 'string' && data.website.trim()) return json({ ok: true });

  const name = line(data?.name, 120);
  const email = line(data?.email, 254);
  const company = line(data?.company, 160);
  const topic = line(data?.topic, 60) || 'Request';
  const need = block(data?.need, 4000);

  if (!name) return json({ error: 'missing_name' }, 400);
  if (!EMAIL_RE.test(email)) return json({ error: 'invalid_email' }, 400);
  if (!need) return json({ error: 'missing_need' }, 400);

  const ref = request.headers.get('referer') ?? '';
  const page = /^https?:\/\//i.test(ref) ? ref.slice(0, 300) : 'unknown';

  const text = [
    `Topic: ${topic}`,
    `Name: ${name}`,
    `Email: ${email}`,
    `Company: ${company || '(not given)'}`,
    '',
    need,
    '',
    `Sent from ${page}`,
  ].join('\n');

  try {
    const res = await fetch(RESEND, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: cfg.from,
        to: [cfg.to],
        reply_to: email,
        subject: `${topic}: ${name}${company ? ` (${company})` : ''}`,
        text,
      }),
    });
    if (!res.ok) {
      console.error('[lead] Resend send failed', res.status);
      return json({ error: 'upstream' }, 502);
    }
    return json({ ok: true });
  } catch (err) {
    console.error('[lead] Resend request error', err?.message);
    return json({ error: 'upstream' }, 502);
  }
}
