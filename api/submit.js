// Vercel serverless function: POST /api/submit
//
// Sends each contact-form submission by email through Formspree. The Formspree
// endpoint lives in a Vercel env var, so the browser never sees it.
//
// Env vars (Vercel → Project → Settings → Environment Variables):
//   FORMSPREE_ENDPOINT   e.g. https://formspree.io/f/xxxxxxxx   (required)
//
// Logging: never log submitter details (names, emails, phones, messages).

const INTERESTS = new Set([
  "Joining the Program (Participant Interest List)",
  "Women Veterans Services",
  "Partnership",
  "Sponsoring a Woman",
  "Volunteering",
  "Donating",
  "General Question",
]);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clip = (v, n) => String(v ?? "").trim().slice(0, n);

function readBody(req) {
  // Vercel parses JSON bodies for Node functions; fall back to a raw string just in case.
  if (req.body && typeof req.body === "object") return req.body;
  try {
    return JSON.parse(req.body || "{}");
  } catch {
    return null;
  }
}

async function sendToFormspree(payload) {
  const endpoint = process.env.FORMSPREE_ENDPOINT;
  if (!endpoint) throw new Error("FORMSPREE_ENDPOINT not set");
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`formspree_${res.status}`);
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "method_not_allowed" });
  }

  const body = readBody(req);
  if (!body) return res.status(400).json({ ok: false, error: "bad_json" });

  // Honeypot: bots fill hidden fields. Pretend success, send nothing.
  if (body.website) return res.status(200).json({ ok: true });

  const row = {
    name: clip(body.name, 120),
    email: clip(body.email, 200),
    phone: clip(body.phone, 40) || null,
    interest: INTERESTS.has(body.interest) ? body.interest : "General Question",
    message: clip(body.message, 4000),
  };

  if (!row.name || !EMAIL_RE.test(row.email) || !row.message) {
    return res.status(400).json({ ok: false, error: "validation" });
  }

  try {
    await sendToFormspree({ ...row, _subject: `New TRW inquiry: ${row.interest}` });
  } catch (err) {
    console.error("submit: formspree failed", err.message);
    return res.status(502).json({ ok: false, error: "email_failed" });
  }

  return res.status(200).json({ ok: true });
};
