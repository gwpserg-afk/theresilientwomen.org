/* ===== The Resilient Women — site behavior ===== */

/* ---------------------------------------------------------------
   CONFIG — fill these in once the accounts exist.
   Both are optional to build the site; the form degrades gracefully.
   --------------------------------------------------------------- */
const CONFIG = {
  // Formspree: create a form at https://formspree.io → paste the endpoint.
  // e.g. "https://formspree.io/f/xxxxxxxx"
  FORMSPREE_ENDPOINT: "https://formspree.io/f/xojgnglp",

  // Supabase (optional database of submissions):
  // Project URL + anon public key from supabase.com → Settings → API.
  // Table `submissions` with columns: name, email, phone, interest, message, created_at.
  SUPABASE_URL: "https://epedebihqfvwpksprvep.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVwZWRlYmlocWZ2d3Brc3BydmVwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ3OTI1NzAsImV4cCI6MjEwMDM2ODU3MH0.X7wBVSYpeykcEszoURkn0Jzn1U1YIsVTMaLmS2kKmU8",
  SUPABASE_TABLE: "submissions",

  // Google Sheet (Apps Script web app) — client-friendly live view of submissions.
  // SHEETS_SECRET must match the SECRET constant in the Apps Script.
  SHEETS_ENDPOINT: "https://script.google.com/macros/s/AKfycbw-W530XfeHeK8oOE06XCGL58wSEOHTk8nvWbMlrQYz8Me4x1qcZ5N46aYT0Mbwn7r0/exec",
  SHEETS_SECRET: "rw-live-2026",
};

/* ===== Nav: mobile toggle + scroll shadow ===== */
const nav = document.getElementById("nav");
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");

navToggle?.addEventListener("click", () => navLinks.classList.toggle("open"));
navLinks?.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => navLinks.classList.remove("open"))
);
window.addEventListener("scroll", () => {
  nav.classList.toggle("scrolled", window.scrollY > 10);
});

/* ===== Scroll reveal ===== */
const revealEls = document.querySelectorAll(
  ".mv__card, .card, .stat, .involve, .quote, .contact__info, .form, " +
  ".feature__body, .feature__panel, .step, .callout, .cta-band, .pathway__step, .map"
);
revealEls.forEach((el) => el.classList.add("reveal"));
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        io.unobserve(e.target);
      }
    });
  },
  { threshold: 0.12 }
);
revealEls.forEach((el) => io.observe(el));

/* ===== Footer year ===== */
document.getElementById("year").textContent = new Date().getFullYear();

/* ===== Hero parallax (subtle, follows cursor) ===== */
const heroVisual = document.getElementById("heroVisual");
const hero = document.getElementById("home");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (heroVisual && hero && !reduceMotion && window.matchMedia("(min-width: 861px)").matches) {
  hero.addEventListener("mousemove", (e) => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    heroVisual.style.transform = `translate(${x * -18}px, ${y * -14}px)`;
  });
  hero.addEventListener("mouseleave", () => {
    heroVisual.style.transform = "translate(0,0)";
  });
}

/* ===== Contact form: Formspree (email) + Supabase (database) ===== */
const form = document.getElementById("contactForm");
const statusEl = document.getElementById("formStatus");
const submitBtn = document.getElementById("formSubmit");

// Pre-select the "interest" dropdown from a ?interest= link (conversion CTAs).
(function presetInterest() {
  if (!form) return;
  const key = new URLSearchParams(location.search).get("interest");
  if (!key) return;
  const map = {
    mentor: "Become a mentor",
    join: "Join a program",
    partner: "Partner (employer)",
    volunteer: "Volunteer",
    donate: "Support / Donate",
  };
  const sel = form.querySelector('select[name="interest"]');
  const val = map[key.toLowerCase()];
  if (sel && val) sel.value = val;
})();

form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());

  setStatus("Sending…", "");
  submitBtn.disabled = true;

  try {
    // 1) Send the email via Formspree (critical path)
    await sendToFormspree(data);

    // 2) Store in Supabase database (best-effort — never blocks the email)
    saveToSupabase(data).catch((err) => console.warn("Supabase save skipped:", err));

    // 3) Append to the Google Sheet (best-effort — client-friendly view)
    saveToSheet(data).catch((err) => console.warn("Sheet save skipped:", err));

    setStatus("💜 Thank you! Your message has been sent — we'll be in touch soon.", "success");
    form.reset();
  } catch (err) {
    console.error(err);
    setStatus(
      "Sorry, something went wrong. Please email us directly at Team@theresilientwomen.org.",
      "error"
    );
  } finally {
    submitBtn.disabled = false;
  }
});

async function sendToFormspree(data) {
  if (!CONFIG.FORMSPREE_ENDPOINT) {
    console.warn("Formspree endpoint not set — skipping email send.");
    return;
  }
  const res = await fetch(CONFIG.FORMSPREE_ENDPOINT, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Formspree submission failed");
}

async function saveToSupabase(data) {
  if (!CONFIG.SUPABASE_URL || !CONFIG.SUPABASE_ANON_KEY) {
    console.warn("Supabase not set — skipping database save.");
    return;
  }
  const res = await fetch(
    `${CONFIG.SUPABASE_URL}/rest/v1/${CONFIG.SUPABASE_TABLE}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: CONFIG.SUPABASE_ANON_KEY,
        Authorization: `Bearer ${CONFIG.SUPABASE_ANON_KEY}`,
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        phone: data.phone || null,
        interest: data.interest,
        message: data.message,
      }),
    }
  );
  if (!res.ok) throw new Error("Supabase insert failed");
}

async function saveToSheet(data) {
  if (!CONFIG.SHEETS_ENDPOINT) {
    console.warn("Google Sheet endpoint not set — skipping.");
    return;
  }
  // Apps Script web apps don't send CORS headers, so use no-cors + text/plain
  // (a "simple" request that skips preflight). We can't read the response, which
  // is fine for a best-effort write.
  await fetch(CONFIG.SHEETS_ENDPOINT, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ ...data, secret: CONFIG.SHEETS_SECRET }),
  });
}

function setStatus(msg, type) {
  statusEl.textContent = msg;
  statusEl.className = "form__status" + (type ? " " + type : "");
}
