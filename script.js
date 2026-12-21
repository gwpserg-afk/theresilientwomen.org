/* ===== The Resilient Women — site behavior =====
   No secrets live in this file. The contact form posts to /api/submit, a
   Vercel serverless function that holds every key in environment variables. */

/* ===== CONFIG — the only line to change when online giving is ready ===== */
const CONFIG = {
  // Stripe Payment Link, e.g. "https://buy.stripe.com/xxxx". Leave "" until it exists.
  DONATE_URL: "",
};

// When DONATE_URL is set, every Donate button goes straight to it and the
// donate page reveals its "Give online" button.
if (CONFIG.DONATE_URL) {
  document.querySelectorAll("[data-donate-url]").forEach((a) => {
    a.href = CONFIG.DONATE_URL;
    a.target = "_blank";
    a.rel = "noopener";
  });
  const online = document.getElementById("donateOnline");
  if (online) {
    online.href = CONFIG.DONATE_URL;
    online.target = "_blank";
    online.rel = "noopener";
    online.hidden = false;
  }
}

/* ===== Nav: mobile toggle + scroll shadow ===== */
const nav = document.getElementById("nav");
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");

function setMenu(open) {
  navLinks?.classList.toggle("open", open);
  navToggle?.setAttribute("aria-expanded", String(open));
  navToggle?.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
navToggle?.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
navLinks?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

const onScroll = () => nav?.classList.toggle("scrolled", window.scrollY > 10);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ===== Scroll reveal (respects reduced motion via CSS) ===== */
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
    }),
    { threshold: 0.12 }
  );
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("visible"));
}

/* ===== Contact form → /api/submit ===== */
const form = document.getElementById("contactForm");
const statusEl = document.getElementById("formStatus");
const submitBtn = document.getElementById("formSubmit");

// Preselect "I'm interested in…" from ?type=participant|partner|sponsor|volunteer|veteran|donate
(function presetInterest() {
  if (!form) return;
  const type = new URLSearchParams(location.search).get("type");
  const map = {
    participant: "Joining the Program (Participant Interest List)",
    veteran: "Women Veterans Services",
    partner: "Partnership",
    sponsor: "Sponsoring a Woman",
    volunteer: "Volunteering",
    donate: "Donating",
  };
  const val = map[(type || "").toLowerCase()];
  const sel = form.querySelector('select[name="interest"]');
  if (sel && val) sel.value = val;
})();

function setStatus(msg, type) {
  if (!statusEl) return;
  statusEl.textContent = msg;
  statusEl.className = "form__status" + (type ? " " + type : "");
}

form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  data.source_page = location.pathname;

  // Client-side checks mirror the server; the server is the source of truth.
  if (!data.name?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email || "") || !data.message?.trim()) {
    setStatus("Please fill in your name, a valid email, and a message.", "error");
    return;
  }

  setStatus("Sending…", "");
  submitBtn.disabled = true;

  try {
    const res = await fetch("/api/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(`status ${res.status}`);
    setStatus("💜 Thank you! Your message has been sent. We'll be in touch soon.", "success");
    form.reset();
  } catch (err) {
    setStatus("Sorry, something went wrong. Please email us directly at Team@theresilientwomen.org.", "error");
  } finally {
    submitBtn.disabled = false;
  }
});
