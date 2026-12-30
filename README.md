# HA Campus – website

Bilingual (Hebrew / Arabic, both RTL) static site for מכללת הקמפוס, built with Astro. Hosted on GitHub Pages with the existing domain; a small Cloudflare Worker (`api/`) forwards leads to the HA Campus CRM and powers the AI study advisor.

```bash
npm install
npm run dev        # http://localhost:4321  (Arabic at /ar/)
npm run build      # → dist/  (also refreshes api/src/knowledge.js)
npm test           # static checks over dist/ + worker unit tests
```

| Folder | What |
|---|---|
| `src/content/he.ts`, `ar.ts` | every word on the site, typed (`types.ts`). Edit text here only. |
| `src/config/site.ts` | verified facts: phones, addresses, hours, partners, external links, stats. |
| `src/views/*.astro` | one component per page type, rendered for both languages by thin files in `src/pages/` and `src/pages/ar/`. |
| `src/components/` | layout chrome, lead form, eligibility quiz, chat widget, home sections. |
| `src/scripts/app.ts` | forms, quiz, chat, calculators, filters, consent-gated analytics (loads on every page). `enhance.ts` = GSAP/Lenis motion (idle-loaded, skipped on reduced-motion), `scene.ts` = Three.js hero. |
| `api/` | Cloudflare Worker: `POST /lead`, `POST /chat`, `GET /health`. Secrets live here, never in the site. |
| `src/lib/bagrut.js` + `src/views/Bagrut.astro` | the Bagrut-average calculator at `/bagrut/` and `/ar/bagrut/`: same rules as the old standalone app (recorded in `tests/bagrut.test.mjs`), computed in the browser, with a track recommendation and a WhatsApp share button. |
| `src/lib/plan.js` + `src/views/Plan.astro` | the personal plan at `/my-plan/`: answers → recommended program, printable A4 sheet, WhatsApp share. Answers stay in the visitor's browser (`hc_plan`) unless they send the form; the eligibility quiz pre-fills it. Rules in `tests/plan.test.mjs` |
| `src/lib/compare.js` + `src/views/Compare.astro` | side-by-side comparison of 2–3 programs at `/compare/?p=slug,slug`, built from the programs' own content |
| `src/scripts/vt.js` | page transitions (native View Transitions, inlined in `<head>`): a program card opens into its page. Off for reduced motion; unsupported browsers navigate normally |
| `public/media/hero-student.mp4` | hero video (16 s seamless ping-pong loop, H.264 900×1200, 1.2 MB) generated with Higgsfield Seedance 2.6 from the original hero photo; loads lazily over the still photo, skipped on reduced-motion / data-saver. |
| `legacy/` | full backup of the previous site (27 Dec 2026). |
| `docs/` | AUDIT, GO-LIVE (Pages + domain + worker), CRM-INTEGRATION, COPY-CHANGES. |

Environment (all public, optional – see `.env.example`): `PUBLIC_API_BASE`, `PUBLIC_TURNSTILE_SITE_KEY`, `PUBLIC_GA4_ID`, `PUBLIC_META_PIXEL_ID`, `PUBLIC_SITE_URL`.
