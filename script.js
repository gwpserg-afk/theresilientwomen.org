/* ===== The Resilient Women — site behavior ===== */

/* ---------------------------------------------------------------
   CONFIG — fill these in once the accounts exist.
   Both are optional to build the site; the form degrades gracefully.
   --------------------------------------------------------------- */
const CONFIG = {
  // Donation link (Stripe later). Leave "" until the processor is set up:
  // the Donate page then shows "Contact us to give" instead of a payment button.
  DONATE_URL: "",
};

/* ===== Donate: one-line Stripe hook. When CONFIG.DONATE_URL is set, every
   [data-donate-url] link goes there and the "Give online" block appears. ===== */
if (CONFIG.DONATE_URL) {
  document.querySelectorAll("[data-donate-url]").forEach((a) => (a.href = CONFIG.DONATE_URL));
  const box = document.getElementById("donateOnline");
  if (box) box.hidden = false;
}

/* ===== Nav: mobile toggle + scroll shadow ===== */
const nav = document.getElementById("nav");
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");

navToggle?.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(open));
});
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

/* ===== Contact form: posts to the /api/submit serverless function (no secrets in the browser) ===== */
const form = document.getElementById("contactForm");
const statusEl = document.getElementById("formStatus");
const submitBtn = document.getElementById("formSubmit");

// Pre-select the "interest" dropdown from a ?interest= link (conversion CTAs).
(function presetInterest() {
  if (!form) return;
  const key = new URLSearchParams(location.search).get("interest");
  if (!key) return;
  const map = {
    mentor: "Volunteering",
    join: "Joining the Program (Participant Interest List)",
    partner: "Partnership",
    volunteer: "Volunteering",
    donate: "Donating",
    sponsor: "Sponsoring a Woman",
    veteran: "Women Veterans Services",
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
    const res = await fetch("/api/submit", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, source_page: location.pathname }),
    });
    if (!res.ok) throw new Error("submit failed: " + res.status);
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

function setStatus(msg, type) {
  statusEl.textContent = msg;
  statusEl.className = "form__status" + (type ? " " + type : "");
}
