# Go-live: GitHub Pages + custom domain + API worker

The site is fully static (`npm run build` → `dist/`), so GitHub Pages hosts it as-is. Forms and the AI advisor talk to a tiny Cloudflare Worker (`api/`) that holds the secrets. Until that worker is deployed the site still works: every form falls back to a prefilled WhatsApp message and the advisor answers from the FAQ.

## 1. Push the code
```bash
cd ~/Developer/hacampus-site
git init -b main
git add -A
git commit -m "HA Campus website – premium bilingual rebuild"
gh repo create hacampus-site --private --source=. --push      # or add the remote by hand
```

## 2. Turn on GitHub Pages
Repository → Settings → Pages → **Source: GitHub Actions**. The workflow `.github/workflows/deploy.yml` builds on every push to `main`, runs `npm test`, and deploys `dist/`.

Repository → Settings → Secrets and variables → Actions → **Variables** (all optional, all public values):
| Variable | Value |
|---|---|
| `PUBLIC_API_BASE` | the worker URL, e.g. `https://hacampus-api.<account>.workers.dev` (no trailing slash). Empty = WhatsApp fallback. |
| `PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare Turnstile site key (only together with `TURNSTILE_SECRET` on the worker). |
| `PUBLIC_GA4_ID` | `G-XXXXXXX` – loaded only after cookie consent. |
| `PUBLIC_META_PIXEL_ID` | Meta pixel id – loaded only after cookie consent. |

## 3. Keep the domain
`public/CNAME` already contains `www.ha-campus.co.il`. In Cloudflare DNS:
* `www` → CNAME → `<github-user>.github.io` (proxy **off** / DNS only, at least until the certificate is issued; GitHub needs to validate it).
* apex `ha-campus.co.il` → A records `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (and AAAA `2606:50c0:8000::153` … `8003::153`), or a Cloudflare CNAME-flattened record to `<github-user>.github.io`.
* Repository → Settings → Pages → Custom domain `www.ha-campus.co.il` → wait for the DNS check → tick **Enforce HTTPS**.
* Keep `app.ha-campus.co.il` and `pan.ha-campus.co.il` pointing where they point today; they are untouched.
* The old host answered `/bagrut/` with a server-side calculator (POST to the same URL). GitHub Pages has no server, so the calculator was rebuilt as a static page with the same rules (`src/lib/bagrut.js`); nothing to do.

GitHub Pages serves `404.html` for unknown URLs; the Arabic 404 lives at `/ar/404/` and the Hebrew one offers an Arabic link.

## 4. Deploy the API worker (leads → CRM, AI advisor)
```bash
cd api
npm install
npx wrangler login
npx wrangler secret put LEAD_WEBHOOK_SECRET      # from the CRM project (Vercel env LEAD_WEBHOOK_SECRET)
npx wrangler secret put ANTHROPIC_API_KEY        # optional – enables the AI advisor
npx wrangler secret put TURNSTILE_SECRET         # optional
npx wrangler secret put RESEND_API_KEY           # optional – e-mail copy of each lead (set LEAD_NOTIFY_TO in wrangler.toml)
npx wrangler deploy
curl https://hacampus-api.<account>.workers.dev/health
```
Then set `PUBLIC_API_BASE` (step 2) and re-run the Pages workflow. Optional: `wrangler kv namespace create RATE` and uncomment the binding in `wrangler.toml` for per-IP rate limiting.

Regenerate the advisor's knowledge base whenever `src/content/*.ts` changes: `node scripts/export-knowledge.mjs`, then redeploy the worker (`npm run build` does this automatically).

## 5. After go-live checklist
- [ ] Google Search Console: add the property, submit `https://www.ha-campus.co.il/sitemap-index.xml`.
- [ ] Verify `https://www.ha-campus.co.il/ar/` and one course page in the Rich Results test (Course, FAQPage, EducationalOrganization).
- [ ] Send one test lead from `/contact/` and confirm it appears in the CRM with source `website_form`.
- [ ] Cloudflare: the old `Crawl-delay` robots rule is gone; make sure no page rule still rewrites `/ar`.
- [ ] Decide whether the old PHP host keeps `login.php` (`/tuit`) – nothing on the new site links to it.
