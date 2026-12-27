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
`/booking/` embeds the booking app the old site linked to (`site.external.booking`) and keeps an "open in new window" link. To switch to the CRM's own form, change `embedSrc` in `src/views/Booking.astro` to `site.external.crmBookingEmbed`. Both are already configured in `src/config/site.ts`.

## Activation checklist
1. `wrangler secret put LEAD_WEBHOOK_SECRET` with the CRM's value.
2. Deploy the worker; `GET /health` shows `"crm": true`.
3. Set `PUBLIC_API_BASE` on the Pages build.
4. Submit a test lead; check the CRM lead list (source "website_form", notes contain the page path).

## Analytics events (GA4 after consent)
`eligibility_start`, `eligibility_step`, `lead_submit`, `generate_lead`, `lead_fallback`, `whatsapp_click`, `call_click`, `booking_external`, `chat_open`, `chat_message`, `chance_check`, `usa_campus_click`.
