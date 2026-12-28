# Lead flow and CRM integration

```
visitor → form (static site) ──JSON──▶ Cloudflare Worker /lead ──▶ HA Campus CRM  POST /api/webhooks/lead
                                 │                               ├─▶ optional e-mail (Resend)
                                 │                               └─▶ optional extra webhook (LEAD_FORWARD_URL)
                                 └── no API / error ──▶ WhatsApp deep link with the same details (never lose a lead)
```

## Every lead carries
| Field | Source |
|---|---|
| `full_name`, `phone`, `email` | the form |
| `program` | the page's track (course pages, certificates) or the visitor's choice; values equal the CRM track labels (`crmTrack` in `src/content/he.ts`) so `programs.name ilike` matches. |
| `branch` | `beer_sheva` / `karmiel` when the form asks for it |
| `source` | always `website_form` |
| `notes` | source detail (which form: Hero CTA, Eligibility Quiz, Program page: slug, Contact page, Career Quiz, Exit Intent…), language (he/ar), page path, free message, quiz answers, first/last UTM touch, referrer |

The worker normalises phones (`+972 50…` → `050…`), rejects names < 2 chars, bad phones/e-mails (422 with the field name so the form highlights it), drops honeypot and sub-2.5-second submissions silently, and optionally verifies Turnstile.

## What the CRM already provides (nothing to change there)
* `POST /api/webhooks/lead` protected by header `x-webhook-secret` (`LEAD_WEBHOOK_SECRET`, `CRON_SECRET` also accepted). Payload `{ full_name, phone, email, source, program, branch, notes }`. Dedup/re-inquiry logic lives in the CRM.
* Public booking API `/api/booking*` with a CORS allow-list that already contains `https://ha-campus.co.il` and `https://www.ha-campus.co.il`, and the embeddable page `/booking?embed=1`.

## Booking page
`/booking/` and `/ar/booking/` embed the CRM's own calendar (`site.external.crmBookingEmbed` = `/booking?embed=1`), so every appointment lands in the CRM, which sends the confirmation and the WhatsApp/e-mail reminders. The "open in new window" button opens the same calendar with its header (`site.external.booking`). The embed posts its height (`hacampus-booking:height`); `app.ts` resizes the iframe and accepts the message only from the CRM origin.

* The CRM allows framing only from `https://ha-campus.co.il` and `https://www.ha-campus.co.il` (`frame-ancestors` in its `next.config.mjs`), so on `localhost` the iframe stays blank – that is the CRM's CSP, not a bug. It renders once the site is served from the real domain.
* The third-party booking app the old site used (`beautiful-campus-book-flow.base44.app`) is no longer linked; its URL is kept as `site.external.bookingLegacy` for reference.
* The calendar's track list is the CRM's `BOOKING_TRACKS`; the site does not pass a preselected track (the embed page reads only `embed=1`).

## Activation checklist
1. `wrangler secret put LEAD_WEBHOOK_SECRET` with the CRM's value.
2. Deploy the worker; `GET /health` shows `"crm": true`.
3. Set `PUBLIC_API_BASE` on the Pages build.
4. Submit a test lead; check the CRM lead list (source "website_form", notes contain the page path).

## Analytics events (GA4 after consent)
`eligibility_start`, `eligibility_step`, `lead_submit`, `generate_lead`, `lead_fallback`, `whatsapp_click`, `call_click`, `booking_external`, `chat_open`, `chat_message`, `chance_check`, `usa_campus_click`.
