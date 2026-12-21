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

Set these in **Production** and **Preview**. Never put them in `script.js` or any HTML file.

| Variable | Required | What it is |
|---|---|---|
| `FORMSPREE_ENDPOINT` | **yes** | Formspree form endpoint, e.g. `https://formspree.io/f/xxxxxxxx`. Sends the email notification. |
| `SHEETS_WEBHOOK_URL` | no | Google Apps Script web app `/exec` URL. Appends a row to the team sheet. |
| `SHEETS_SECRET` | no | Shared secret the Apps Script checks before writing. Must match its `SECRET` constant. |
| `SUPABASE_URL` | no | Project URL. Only if a live Supabase project with a `submissions` table exists. |
| `SUPABASE_SERVICE_ROLE_KEY` | no | Server-only key for inserts. Server-side only. Never prefix with `NEXT_PUBLIC_` or expose in the browser. |
| `SUPABASE_TABLE` | no | Defaults to `submissions`. |

Without `FORMSPREE_ENDPOINT` the form returns an error and shows the fallback email address. Sheets and Supabase are best-effort and never block the response.

## Rotation required before launch

The previous site shipped these values in `script.js`, which is public. Treat them as compromised:

1. **Google Apps Script (Sheets)** — open the script, change the `SECRET` constant to a new random string, then **Deploy → Manage deployments → New version**. Copy the new `/exec` URL. Set `SHEETS_WEBHOOK_URL` and `SHEETS_SECRET` in Vercel. Delete the old deployment, since its URL is already public.
2. **Supabase** — the project in the old config (`epedebihqfvwpksprvep`) does not resolve (NXDOMAIN). Either restore it or create a new project. Run `supabase-schema.sql` in the SQL editor. Then set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in Vercel. Rotate the old anon key if that project is still in use.
3. **Formspree** — the endpoint itself is not a secret, but if you want to stop spam, rotate it in Formspree and update `FORMSPREE_ENDPOINT`.

Git history still contains the old secret. Rotation is what makes it safe. Rewriting history is not required.

## Pages

| Path | Page |
|---|---|
| `/` | Home |
| `/about.html` | About Us |
| `/programs.html` | Our Programs (anchors: `#reentry`, `#housing`, `#construction`, `#real-estate`, `#employment`, `#veterans`) |
| `/women-veterans.html` | Women Veterans (new) |
| `/get-involved.html` | Get Involved |
| `/contact.html?type=participant\|veteran\|partner\|sponsor\|volunteer\|donate` | Contact (pre-selects the interest) |
| `/donate` | **Placeholder.** No page exists yet, so this serves the 404 page. Replace with the Stripe link when it's ready. Every Donate button carries `data-donate-url="/donate"`. |

## Notes
- Images live in `images/`. Credits are in `images/CREDITS.md`.
- Resource links on the Programs and Veterans pages are listed for information only. They are not partners.
- The phone number is `(313) 522-2541`. Confirm it before launch.
