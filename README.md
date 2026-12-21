# The Resilient Women — Website

Static HTML/CSS/JS site with one Vercel serverless function (`api/submit.js`) for the contact form.
No build step.

## Local preview
```bash
cd site
python3 -m http.server 5500
# open http://localhost:5500
```
The form calls `/api/submit`, which only exists on Vercel. To test the form locally, use `vercel dev`.

## Environment variables (Vercel → Project → Settings → Environment Variables)

Set in **Production** and **Preview**. Never put them in `script.js` or any HTML file.

| Variable | Required | What it is |
|---|---|---|
| `FORMSPREE_ENDPOINT` | **yes** | Formspree form endpoint, e.g. `https://formspree.io/f/xxxxxxxx`. Every contact submission is emailed through it. |

Without `FORMSPREE_ENDPOINT` the form returns an error and the visitor is shown the fallback email address.

## Secret rotation

The previous site shipped a Google Apps Script secret in `script.js`. That path is removed, but the old value is still in git history and was public. In Google Apps Script, delete the old web-app deployment so its URL stops accepting writes. Nothing in this repo uses it any more.

## Online giving (Stripe)

The Donate page shows "Online giving coming soon" until you set one line in `script.js`:

```js
const CONFIG = { DONATE_URL: "https://buy.stripe.com/your-payment-link" };
```

When it is set, every Donate button goes straight to that link and the Donate page shows a "Give online" button.

## Pages

| Path | Page |
|---|---|
| `/` | Home |
| `/about.html` | About Us |
| `/programs.html` | Our Programs (anchors: `#reentry`, `#housing`, `#construction`, `#real-estate`, `#employment`, `#veterans`) |
| `/women-veterans.html` | Women Veterans (new) |
| `/get-involved.html` | Get Involved |
| `/contact.html?type=participant\|veteran\|partner\|sponsor\|volunteer\|donate` | Contact (pre-selects the interest) |
| `/donate` | Donate page (mission, what gifts fund, contact to give or sponsor). Stripe link via `CONFIG.DONATE_URL` in `script.js`. |

## Notes
- Images live in `images/`. Credits are in `images/CREDITS.md`.
- Resource links on the Programs and Veterans pages are listed for information only. They are not partners.
- The phone number is `(313) 522-2541`. Confirm it before launch.
