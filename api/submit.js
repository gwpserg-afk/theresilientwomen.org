// Vercel serverless function: POST /api/submit
//
// All third-party secrets live in Vercel environment variables. The browser never
// sees them. Pipeline:
//   1. Formspree  → email notification to the team (required; a failure returns 502)
//   2. Supabase   → insert into `submissions`      (only if SUPABASE_* env vars are set; best-effort)
//   3. Google Sheet (Apps Script web app) (only if SHEETS_WEBHOOK_URL is set; best-effort)
//
// Env vars (set in Vercel → Project → Settings → Environment Variables):
//   FORMSPREE_ENDPOINT          e.g. https://formspree.io/f/xxxxxxxx          (required)
//   SUPABASE_URL                e.g. https://<project-ref>.supabase.co          (optional)
//   SUPABASE_SERVICE_ROLE_KEY   server-only key; never shipped to the browser   (optional)
//   SUPABASE_TABLE              default "submissions"                           (optional)
//   SHEETS_WEBHOOK_URL          Apps Script web app /exec URL                   (optional)
//   SHEETS_SECRET               shared secret checked by the Apps Script        (optional)
//
// Logging: never log submitter details (names, emails, phones, messages). Only
// outcome codes are logged.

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

async function saveToSupabase(row) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const table = process.env.SUPABASE_TABLE || "submissions";
  if (!url || !key) return "skipped";
  const res = await fetch(`${url}/rest/v1/${encodeURIComponent(table)}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: key,
      Authorization: `Bearer ${key}`,
      Prefer: "return=minimal",
    },
    body: JSON.stringify(row),
  });
  return res.ok ? "ok" : `error_${res.status}`;
}

async function saveToSheet(row) {
  const url = process.env.SHEETS_WEBHOOK_URL;
  if (!url) return "skipped";
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...row, secret: process.env.SHEETS_SECRET || "" }),
  });
  return res.ok ? "ok" : `error_${res.status}`;
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "method_not_allowed" });
  }

  const body = readBody(req);
  if (!body) return res.status(400).json({ ok: false, error: "bad_json" });

  // Honeypot: bots fill hidden fields. Pretend success, store nothing.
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

  // 1) Email — critical path.
  try {
    await sendToFormspree({ ...row, _subject: `New TRW inquiry: ${row.interest}` });
  } catch (err) {
    console.error("submit: formspree failed", err.message);
    return res.status(502).json({ ok: false, error: "email_failed" });
  }

  // 2) + 3) Database and sheet — best-effort, never block the response.
  const [db, sheet] = await Promise.allSettled([saveToSupabase(row), saveToSheet(row)]);
  console.log("submit: ok", {
    supabase: db.status === "fulfilled" ? db.value : "threw",
    sheet: sheet.status === "fulfilled" ? sheet.value : "threw",
  });

  return res.status(200).json({ ok: true });
};
