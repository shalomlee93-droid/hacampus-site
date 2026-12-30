# Content changes vs. the old site

Everything not listed here is the old site's text, verbatim or lightly re-flowed. No partner, statistic, accreditation, testimonial or price was invented.

| Where | Change | Why |
|---|---|---|
| Home – hero bullets | "תואר B.A בשנתיים", "יומיים בשבוע בלבד", "בלי פסיכומטרי", "שכר לימוד אוניברסיטאי מסובסד" | Same four claims as the old hero, shortened to chips. |
| Home – counters | 95 % / 2 / 100 % kept with the old labels | Unchanged. |
| Home – process section | New 4-step text (consultation → eligibility check → registration → accompaniment) | Written only from facts already on the site (30-min meeting, bagrut-only admission, 1 frontal + 1 Zoom day, personal accompaniment). |
| FAQ | 4 original questions kept; 6 added (duration, branches, consultation, Arabic availability, certificates, students portal) | Each answer repeats an existing fact. |
| Certificates – career quiz | Deterministic result: "people" answers → education/guidance categories; "office" → management/admin | The old quiz returned a random result. |
| Certificates – Arabic | Two course names that were still in Hebrew on /ar were translated | Language consistency. |
| Program pages (6) | New pages assembled from the old course cards + home chapters: summary, facts, for whom, objectives, admission, curriculum, format, partner note, afterwards, FAQ | Where the old site had no fact (exact tuition, exact timetable, scholarship terms) the page says an advisor gives it. |
| Privacy policy | Added "היועץ הדיגיטלי" clause (questions processed by an AI provider, not stored unless details are left) and the cookie-consent sentence | New feature; cookies now consent-gated. |
| Accessibility statement | New page | Required by Israeli regulation; the old site had only a widget. |
| Removed | Autoplay jingle, fake countdown timer, random quiz result, "sienna" widget | Not brand-safe / replaced by native accessibility. |
| Thank-you page | New | Conversion tracking target. |
| Hero visual | The original photo (student with the branded books) was animated into an 8-second realistic clip (Higgsfield Seedance 2.6, image-to-video from that exact photo), played as a silent seamless loop over the photo | Same person, same books, same hallway; the still photo remains the poster/fallback and the only thing search engines and reduced-motion users see. |
| Bagrut calculator (`/bagrut/`, `/ar/bagrut/`) | New in-site page replacing the standalone app: sector toggle, subject rows with units/grade, live weighted average, per-subject bonus table, first check of units (20+) and passing grades (55+) in the mandatory subjects it knows (not an eligibility ruling, and the page says so), a recommendation (degree tracks / certificate studies / teaching conversion) and "send me the result on WhatsApp" | Rules copied 1:1 from the old app's backend (recorded in `tests/bagrut.test.mjs`). The old app needed a server GitHub Pages cannot run. The recommendation texts only restate admission facts already on the program pages; the page says the bonus tables of academic institutions may differ. |
| Booking page | The iframe now shows the CRM's own calendar instead of the base44 booking app | Bookings land in the CRM with its reminders; same visual frame on the page. |
| Personal plan (`/my-plan/`, `/ar/my-plan/`) | New page: five questions → recommended program, why it fits, admission, format, next steps, Bagrut average | Program facts come from the program pages; new wording is limited to the questions, the reasons and a disclaimer that it is not a promise of admission. |
| Program comparison (`/compare/`, `/ar/compare/`) | New page | Existing program texts side by side; nothing new claimed. |
| Privacy policy | Added "כלים אישיים באתר" clause: calculator and plan answers stay in the browser unless sent | Describes how the new tools work. Worth a legal read together with the rest of the policy. |

Open questions for the owner (nothing on the site depends on them):
1. Oranim, Beit Berl, Sapir, Haifa, Al-Qasemi, Arab Academic College Haifa are shown as "partner institutions" exactly as before. Confirm the list is still current.
2. The old site mentioned "שכר לימוד אוניברסיטאי מסובסד" without a figure. If a figure can be published, add it to `src/content/*.ts` (programs → facts).
