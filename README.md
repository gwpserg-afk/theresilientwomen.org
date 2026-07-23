# The Resilient Women — Website

Static site (HTML/CSS/JS). No build step. Deploys to Vercel in seconds.

## Local preview
```bash
cd site
python3 -m http.server 5500
# open http://localhost:5500
```

## Go live (checklist)
1. **Formspree** — make a form at https://formspree.io (send to Team@theresilientwomen.org),
   copy its endpoint into `FORMSPREE_ENDPOINT` in `script.js`.
2. **Supabase** (the "spreadsheet database") — create a project at https://supabase.com,
   run `supabase-schema.sql` in the SQL editor, then paste the Project URL + anon key into
   `SUPABASE_URL` / `SUPABASE_ANON_KEY` in `script.js`. Submissions show up as rows in the
   Table editor.
3. **Deploy to Vercel** — `vercel` (or drag the `site/` folder into vercel.com). Framework = "Other".
4. **Domain** — in Vercel add `theresilientwomen.org`, then in name.com point the DNS to Vercel
   (A record `76.76.21.21` + CNAME `www` → `cname.vercel-dns.com`, or use Vercel nameservers).
5. **Phone number** — replace the `(000) 000-0000` placeholder in `index.html` (2 spots: contact
   list + `tel:` link) before final delivery.

## Notes
- The form works even before Formspree/Supabase are set — it just logs a warning and skips those
  steps. Wire both up before launch.
- Supabase RLS allows insert-only from the browser; nobody can read submissions client-side.
