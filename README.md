# The Resilient Women — Website

Static site (HTML/CSS/vanilla JS) with one Vercel serverless function for the contact form.
No build step.

## Local preview
```bash
cd site
python3 -m http.server 5500
# open http://localhost:5500
```
The contact form posts to `/api/submit`, which only works on Vercel (see below). Local preview
shows the pages; a submission will fail locally unless you run `npx vercel dev`.

## Structure
- `index.html`, `about.html`, `programs.html`, `women-veterans.html`, `get-involved.html`,
  `donate.html`, `contact.html`, `404.html` — pages
- `styles.css`, `script.js` — shared styles and behavior
- `api/submit.js` — serverless function: validates the form and forwards it to Formspree
- `vercel.json` — `/donate` rewrite to `donate.html`
- `images/` — licensed photos; sources and credits are in `images/CREDITS.md`

## Environment variables (Vercel)
| Name | Required | Notes |
|---|---|---|
| `FORMSPREE_ENDPOINT` | yes | Formspree form endpoint, e.g. `https://formspree.io/f/xxxxxxxx`. Set it for **Production and Preview** scopes. |

No other secrets are used. Never put keys in `script.js` or any other browser-visible file.

## Deploy
- Preview: `npx vercel deploy --yes`
- Production: `npx vercel deploy --prod --yes`

## Donations (Stripe, later)
Donate links and the "Give online" block are wired to one setting:
- In `script.js`, set `CONFIG.DONATE_URL` to the Stripe payment link.
- When it's set, every `data-donate-url` link goes there and the online-giving block appears.
- Until then the Donate page shows "Contact us to give." Do not add tax-deductibility claims
  beyond what the site already states until the organization confirms them.

## Notes
- Phone and email: `(313) 522-2541`, `Team@theresilientwomen.org`.
- Formspree is the only destination for submissions; there is no database.
