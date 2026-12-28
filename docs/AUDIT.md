# HA Campus – audit of the existing site (27 Dec 2026)

Source: https://www.ha-campus.co.il/ (Hebrew) and /ar (Arabic), fetched through a real browser (the host sits behind a Cloudflare challenge that blocks plain HTTP clients). A full copy is in `legacy/original-site/` (`ha-campus-backup-2026-12-27.tar` plus the extracted files) and the page texts, inline scripts and styles are in `legacy/`.

## What the old site is
| Item | Finding |
|---|---|
| Stack | One ~157 KB PHP-served HTML document per route (HestiaCP host, Cloudflare in front). Tailwind CDN, Font Awesome CDN, Heebo (Google Fonts), Cloudflare Turnstile, "sienna" accessibility widget, ~50 KB inline JS (one obfuscated 9.6 KB block handles the lead POST). |
| Routing | `/about`, `/courses`, `/certificates`, `/faq`, `/terms`, `/privacy` all serve the **same** document; the "pages" are hidden sections toggled by `openRoute()` with `pushState`. Arabic is a second copy of the document at `/ar`. |
| Languages | Hebrew + Arabic, both RTL. No `hreflang`, no `<link rel=alternate>`. Two Arabic certificate items were left in Hebrew. |
| SEO | Title/description present; **no sitemap** (404), `robots.txt` contains only `Crawl-delay: 10`, no canonical, no structured data, no favicon. OG image `img001.webp`. |
| Forms | Multi-step "eligibility" quiz (age → bagrut → track → name/phone/email) posting to `?action=submit` with UTM data, page load time, Turnstile token, `campaign_type`. Plain lead form in the consult section. Exit-intent popup. |
| Integrations | WhatsApp `wa.me/972509393274`; students portal `app.ha-campus.co.il`; internal calculator `pan.ha-campus.co.il`; Bagrut-average calculator app at `/bagrut/` (380 KB standalone page); consultation booking at `beautiful-campus-book-flow.base44.app`; `/tuit` → `login.php` (internal); USA Campus modal → usacampus.com. |
| Media | Logo `hacampus.png` (178×48 – low-res), 4 photos (`img001`, `new1`–`new3` .webp), `uscampus_mod.jpg`, 6 partner logos (`prt_*.png`, 300 px wide), background jingle `hacampus.mp3` (1:53, autoplay attempt). |
| Content integrity | "Testimonials": none exist on the old site. Counters: 95 % / 2 / 100 %. Career quiz result was **random** (`Math.random()`). Fake "evergreen" countdown timer (hidden). |
| Accessibility | Third-party widget only; several buttons without names; colour contrast of amber text on white fails AA; no skip link; headings not hierarchical (multiple `h1`). |
| Performance | Tailwind + FA from CDN, render-blocking; ~157 KB HTML with all pages inlined; no image `srcset`. |

## What was kept
* Every piece of visible text in both languages (see `src/content/he.ts`, `src/content/ar.ts`), including the hidden-section texts (about, courses, certificates, FAQ, terms, privacy).
* Logo, brand colours (teal `#007070`, orange `#e86828`, amber `#f8a818`), the three-spine logo motif, all photos.
* Phone, WhatsApp, e-mail, both branch addresses, social links, consultation hours, partner institutions.
* All external integrations and URLs: students portal, booking app, bagrut calculator (rebuilt as a site page at the same URL `/bagrut/`; the old app needed its own backend, which GitHub Pages cannot run – its backup is in `legacy/original-site/bagrut/`), internal calculator, USA Campus.
* The URL scheme: `/`, `/about`, `/courses`, `/certificates`, `/faq`, `/terms`, `/privacy`, `/ar`, `/bagrut/` all still resolve (now as real pages). New URLs were added, never removed.
* The eligibility quiz flow (same questions, same answer options) and the lead payload fields (now richer).

## What was changed on purpose (see COPY-CHANGES.md)
* Career quiz result is deterministic (based on the answers) instead of random.
* Autoplay audio jingle and the fake countdown were not carried over.
* No testimonials section: there were no verified testimonials to show.
* Arabic texts that were left in Hebrew were translated; privacy policy gained a clause about the AI advisor.

## Not recoverable
* `hacampus.mp3` and `/tuit` (`login.php`) are server-side/internal and were not migrated. Nothing on the new site links to them.
