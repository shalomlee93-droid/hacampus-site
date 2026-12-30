/**
 * Runs on every page: header, drawer, quiz modal, lead forms (API → WhatsApp fallback), chat widget,
 * calculators, FAQ search, certificate filter, counters, reveal, attribution, consent-gated analytics.
 * No framework; ~9 KB gzipped. The motion layer (enhance.ts) and the 3D scene (scene.ts) load later, lazily.
 */
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
const body = document.body;
const LANG = body.dataset.lang === 'ar' ? 'ar' : 'he';
const API = body.dataset.api || '';
const WA = body.dataset.wa || '';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- analytics (consent-gated) ---------- */
type Ev = Record<string, string | number | boolean | undefined>;
const CONSENT_KEY = 'hc_consent';
function consent(): 'grant' | 'deny' | null { try { return localStorage.getItem(CONSENT_KEY) as 'grant' | 'deny' | null; } catch { return null; } }
const queue: { name: string; p: Ev }[] = [];
export function track(name: string, p: Ev = {}) {
  const w = window as unknown as { gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void; dataLayer?: unknown[] };
  p = { ...p, lang: LANG, page: location.pathname };
  if (w.gtag) w.gtag('event', name, p); else queue.push({ name, p });
  if (w.fbq && name === 'generate_lead') w.fbq('track', 'Lead', p);
  if (location.hostname === 'localhost') console.debug('[track]', name, p);
}
function loadAnalytics() {
  const ga = body.dataset.ga, px = body.dataset.pixel;
  const w = window as unknown as { dataLayer: unknown[]; gtag: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void };
  if (ga && !$('script[data-ga4]')) {
    const s = document.createElement('script'); s.src = `https://www.googletagmanager.com/gtag/js?id=${ga}`; s.async = true; s.dataset.ga4 = '1'; document.head.appendChild(s);
    w.dataLayer = w.dataLayer || []; w.gtag = function () { w.dataLayer.push(arguments); }; w.gtag('js', new Date()); w.gtag('config', ga, { anonymize_ip: true });
    queue.splice(0).forEach((q) => w.gtag('event', q.name, q.p));
  }
  if (px && !w.fbq) {
    const f = function (...a: unknown[]) { (f as unknown as { q: unknown[][] }).q.push(a); } as unknown as { q: unknown[][]; loaded: boolean; version: string; callMethod?: unknown };
    f.q = []; f.loaded = true; f.version = '2.0'; w.fbq = f as unknown as (...a: unknown[]) => void;
    const s = document.createElement('script'); s.src = 'https://connect.facebook.net/en_US/fbevents.js'; s.async = true; document.head.appendChild(s);
    w.fbq('init', px); w.fbq('track', 'PageView');
  }
}
(function initConsent() {
  const banner = $('#cookie'); if (!banner) return;
  const needs = Boolean(body.dataset.ga || body.dataset.pixel);
  const c = consent();
  if (c === 'grant') loadAnalytics();
  else if (needs && !c) banner.setAttribute('data-open', '');
  $$('[data-consent]', banner).forEach((b) => b.addEventListener('click', () => {
    const v = (b as HTMLElement).dataset.consent as 'grant' | 'deny';
    try { localStorage.setItem(CONSENT_KEY, v); } catch { /* private mode */ }
    banner.removeAttribute('data-open'); if (v === 'grant') loadAnalytics();
  }));
})();

/* ---------- attribution (first/last touch) ---------- */
(function attribution() {
  const p = new URLSearchParams(location.search);
  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'];
  const touch: Record<string, string> = {}; keys.forEach((k) => { const v = p.get(k); if (v) touch[k] = v.slice(0, 120); });
  if (Object.keys(touch).length) {
    touch.landing = location.pathname; touch.at = new Date().toISOString();
    try { if (!localStorage.getItem('hc_first')) localStorage.setItem('hc_first', JSON.stringify(touch)); sessionStorage.setItem('hc_last', JSON.stringify(touch)); } catch { /* ignore */ }
  }
  if (!sessionStorage.getItem('hc_ref') && document.referrer && !document.referrer.includes(location.host)) sessionStorage.setItem('hc_ref', document.referrer.slice(0, 200));
})();
function attributionPayload() {
  const g = (k: string, s: Storage) => { try { const v = s.getItem(k); return v ? JSON.parse(v) : undefined; } catch { return undefined; } };
  return { first: g('hc_first', localStorage), last: g('hc_last', sessionStorage), referrer: sessionStorage.getItem('hc_ref') || undefined };
}

/* ---------- header ---------- */
(function header() {
  const h = $('#header'); if (!h) return;
  let last = 0; const bar = $('.progress i');
  const onScroll = () => {
    const y = scrollY; h.classList.toggle('scrolled', y > 12);
    if (y > 320 && y > last + 6 && !body.classList.contains('menu-open')) h.classList.add('hidden-up'); else if (y < last - 6 || y < 320) h.classList.remove('hidden-up');
    last = y;
    if (bar) { const max = document.documentElement.scrollHeight - innerHeight; bar.style.setProperty('--p', String(max > 0 ? Math.min(1, y / max) : 0)); }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const drawer = $('#drawer'); const openBtn = $('[data-open-menu]');
  const open = () => { drawer?.setAttribute('data-open', ''); body.classList.add('menu-open'); openBtn?.setAttribute('aria-expanded', 'true'); ($('[data-close-menu].menu-btn') as HTMLElement | null)?.focus(); };
  const close = () => { drawer?.removeAttribute('data-open'); body.classList.remove('menu-open'); openBtn?.setAttribute('aria-expanded', 'false'); openBtn?.focus(); };
  openBtn?.addEventListener('click', open);
  $$('[data-close-menu]').forEach((b) => b.addEventListener('click', close));
  $$('#drawer nav a').forEach((a) => a.addEventListener('click', close));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { close(); closeQuiz(); closeChat(); } });
})();

/* ---------- quiz modal ---------- */
const quiz = $('#quiz-modal');
let quizStep = 1; const quizData: Record<string, string> = {}; const quizIndex: Record<string, number> = {}; let quizSource = 'General';
function setQuizStep(n: number) {
  quizStep = n;
  $$('.quiz-step', quiz!).forEach((s) => s.toggleAttribute('data-active', s.getAttribute('data-step') === String(n)));
  const bar = $('[data-quiz-bar]', quiz!); if (bar) bar.style.width = `${Math.min(100, ((n - 1) / 4) * 100)}%`;
  const line = $('[data-quiz-stepline]', quiz!); if (line) line.textContent = line.textContent!.replace(/\d+/, String(Math.min(n, 4)));
  const back = $('[data-quiz-back]', quiz!); if (back) back.hidden = n <= 1 || n >= 5;
  if (n === 4) ($('#qz-name') as HTMLInputElement | null)?.focus();
  track('eligibility_step', { step: n });
}
let lastFocus: Element | null = null;
export function openQuiz(source = 'General') {
  if (!quiz) return; quizSource = source; lastFocus = document.activeElement;
  quiz.setAttribute('data-open', ''); body.classList.add('menu-open'); setQuizStep(1);
  (quiz.querySelector('.choice') as HTMLElement | null)?.focus();
  track('eligibility_start', { source });
}
function closeQuiz() { if (!quiz?.hasAttribute('data-open')) return; quiz.removeAttribute('data-open'); body.classList.remove('menu-open'); (lastFocus as HTMLElement | null)?.focus?.(); }
(function initQuiz() {
  if (!quiz) return;
  $$('[data-open-quiz]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); openQuiz((b as HTMLElement).dataset.source || 'General'); }));
  $$('[data-close-quiz]', quiz).forEach((b) => b.addEventListener('click', closeQuiz));
  $$('[data-quiz-pick]', quiz).forEach((b) => b.addEventListener('click', () => {
    const el = b as HTMLElement; quizData[el.dataset.quizPick!] = el.dataset.value!; quizIndex[el.dataset.quizPick!] = Number(el.dataset.index);
    const payload = $('[data-quiz-payload]', quiz) as HTMLInputElement | null; if (payload) payload.value = JSON.stringify({ ...quizData, source: quizSource });
    const prog = $('[data-quiz-program]', quiz) as HTMLInputElement | null;
    if (prog && el.dataset.quizPick === 'track') prog.value = /B\.A/.test(el.dataset.value!) ? 'תואר ראשון רב־תחומי' : /הוראה|تدريس/.test(el.dataset.value!) ? 'מסלולי הסבה נוספים' : 'לימודי תעודה';
    setQuizStep(quizStep + 1);
  }));
  $('[data-quiz-back]', quiz)?.addEventListener('click', () => setQuizStep(Math.max(1, quizStep - 1)));
  if (location.hash === '#eligibility') setTimeout(() => openQuiz('Deep link'), 300);
})();

/** Hand the quiz answers to the personal plan page (stays in this browser; read by plan.ts through cleanAnswers). */
function saveQuizPlan(name: string) {
  try {
    const old = JSON.parse(localStorage.getItem('hc_plan') || 'null') || {};
    localStorage.setItem('hc_plan', JSON.stringify({ ...old, name, goal: ['ba', 'teaching', 'certificate'][quizIndex.track], bagrut: quizIndex.bagrut === 0 ? 'full' : 'partial', age: quizIndex.age }));
  } catch { /* private mode: the plan page asks again */ }
}

/* ---------- lead forms ---------- */
function setStatus(form: HTMLFormElement, state: 'success' | 'error' | 'fallback' | '', text = '') {
  const s = $('.form-status', form); if (!s) return; s.textContent = text; if (state) s.setAttribute('data-state', state); else s.removeAttribute('data-state');
}
const MSG = {
  he: { success: 'הפרטים התקבלו בהצלחה! יועץ לימודים יצור איתך קשר בהקדם.', error: 'אירעה שגיאה בשליחת הטופס. אנא נסו שוב או כתבו לנו בוואטסאפ.', fallback: 'הטופס לא זמין כרגע – שלחו לנו את הפרטים בוואטסאפ בלחיצה אחת.', wa: 'שלום, השארתי פרטים באתר הקמפוס', name: 'שם', phone: 'טלפון', email: 'מייל', program: 'מסלול', message: 'הודעה', page: 'עמוד' },
  ar: { success: 'تم استلام التفاصيل بنجاح! سيتصل بكم مستشار دراسي قريباً.', error: 'حدث خطأ أثناء إرسال النموذج. يرجى المحاولة مجدداً أو مراسلتنا عبر واتساب.', fallback: 'النموذج غير متاح حالياً – أرسلوا لنا التفاصيل عبر واتساب بضغطة واحدة.', wa: 'مرحباً، تركت تفاصيلي في موقع الكامبوس', name: 'الاسم', phone: 'الهاتف', email: 'البريد', program: 'المسار', message: 'الرسالة', page: 'الصفحة' },
}[LANG];
function validate(form: HTMLFormElement) {
  let ok = true;
  $$<HTMLInputElement>('input[required], select[required]', form).forEach((i) => {
    let valid = i.checkValidity();
    if (i.name === 'phone') valid = i.value.replace(/\D/g, '').length >= 9;
    if (i.name === 'full_name') valid = i.value.trim().length >= 2;
    i.setAttribute('aria-invalid', valid ? 'false' : 'true'); if (!valid) ok = false;
  });
  const email = $<HTMLInputElement>('input[name=email]', form);
  if (email && email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value)) { email.setAttribute('aria-invalid', 'true'); ok = false; } else email?.setAttribute('aria-invalid', 'false');
  if (!ok) ($('[aria-invalid=true]', form) as HTMLElement | null)?.focus();
  return ok;
}
function waFallbackUrl(form: HTMLFormElement, data: Record<string, string>) {
  const lines = [MSG.wa, `${MSG.name}: ${data.full_name}`, `${MSG.phone}: ${data.phone}`];
  if (data.email) lines.push(`${MSG.email}: ${data.email}`);
  const program = data.program || form.dataset.program;
  if (program) lines.push(`${MSG.program}: ${program}`);
  if (data.message) lines.push(`${MSG.message}: ${data.message}`);
  lines.push(`${MSG.page}: ${location.href}`);
  return `https://wa.me/${WA}?text=${encodeURIComponent(lines.join('\n'))}`;
}
function showFallback(form: HTMLFormElement, data: Record<string, string>) {
  setStatus(form, 'fallback', MSG.fallback);
  const a = $<HTMLAnchorElement>('[data-wa-fallback]', form); if (a) { a.href = waFallbackUrl(form, data); a.hidden = false; a.focus(); }
  const plan = $('[data-quiz-plan]', form); if (plan) plan.hidden = false;
}
(function initForms() {
  $$<HTMLFormElement>('[data-lead-form]').forEach((form) => {
    const started = $<HTMLInputElement>('[data-started]', form); if (started) started.value = String(Date.now());
    $$<HTMLInputElement>('input, select', form).forEach((i) => i.addEventListener('input', () => i.setAttribute('aria-invalid', 'false')));
    const phone = $<HTMLInputElement>('input[name=phone]', form); phone?.addEventListener('input', () => { phone.value = phone.value.replace(/[^0-9+\-\s()]/g, ''); });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validate(form)) return;
      const fd = new FormData(form); const data: Record<string, string> = {};
      fd.forEach((v, k) => { data[k] = String(v); });
      if (data.website) { setStatus(form, 'success', MSG.success); return; } // honeypot: pretend
      if (form.closest('#quiz-modal')) saveQuizPlan(data.full_name.trim());
      const btn = $<HTMLButtonElement>('button[type=submit]', form)!; btn.setAttribute('aria-busy', 'true');
      const payload = {
        full_name: data.full_name.trim(), phone: data.phone.trim(), email: (data.email || '').trim() || undefined,
        program: data.program || form.dataset.program || undefined, branch: data.branch || undefined, message: data.message || undefined,
        quiz: data.quiz ? JSON.parse(data.quiz) : undefined, source_detail: form.dataset.source, lang: LANG, page: location.pathname, page_url: location.href,
        started_at: Number(data.started_at) || undefined, attribution: attributionPayload(), turnstile: data['cf-turnstile-response'] || undefined,
      };
      track('lead_submit', { source: form.dataset.source || '', program: payload.program || '' });
      if (!API) { btn.removeAttribute('aria-busy'); showFallback(form, data); track('lead_fallback', { reason: 'no_api' }); return; }
      try {
        const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 12000);
        const r = await fetch(`${API}/lead`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctrl.signal });
        clearTimeout(t);
        const j = await r.json().catch(() => ({}));
        if (r.ok && j.ok) {
          setStatus(form, 'success', MSG.success); form.reset(); btn.removeAttribute('aria-busy');
          track('generate_lead', { source: form.dataset.source || '', program: payload.program || '' });
          if (form.closest('#quiz-modal')) setQuizStep(5); else if (!form.closest('.modal')) setTimeout(() => { location.href = (LANG === 'ar' ? '/ar' : '') + '/thank-you/'; }, 900);
        } else if (r.status === 422 && j.field) {
          const f = $<HTMLInputElement>(`[name=${j.field}]`, form); f?.setAttribute('aria-invalid', 'true'); f?.focus(); btn.removeAttribute('aria-busy');
        } else { btn.removeAttribute('aria-busy'); showFallback(form, data); track('lead_fallback', { reason: `http_${r.status}` }); }
      } catch { btn.removeAttribute('aria-busy'); showFallback(form, data); track('lead_fallback', { reason: 'network' }); }
    });
  });
  $$('[data-track]').forEach((a) => a.addEventListener('click', () => track((a as HTMLElement).dataset.track!, { href: (a as HTMLAnchorElement).href })));
})();

/* ---------- chat ---------- */
const chat = $('#chat');
function closeChat() { if (!chat?.hasAttribute('data-open')) return; chat.removeAttribute('data-open'); $('[data-open-chat]')?.setAttribute('aria-expanded', 'false'); }
(function initChat() {
  if (!chat) return;
  const log = $('[data-chat-log]', chat)!; const form = $<HTMLFormElement>('[data-chat-form]', chat)!; const input = $<HTMLInputElement>('input', form)!;
  const kb: { q: string; a: string }[] = JSON.parse(chat.dataset.kb || '[]');
  const history: { role: 'user' | 'assistant'; content: string }[] = [];
  const add = (role: 'bot' | 'user', text: string, typing = false) => {
    const d = document.createElement('div'); d.className = `msg ${role}${typing ? ' typing' : ''}`;
    if (typing) d.innerHTML = '<i></i><i></i><i></i>'; else d.textContent = text;
    log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
  };
  const greet = () => { if (!log.children.length) add('bot', LANG === 'ar' ? 'مرحباً! أنا المستشار الرقمي للكامبوس. اسألوني عن المسارات، شروط القبول أو الفروع.' : 'שלום! אני היועץ הדיגיטלי של הקמפוס. שאלו אותי על המסלולים, תנאי הקבלה או הסניפים.'); };
  $$('[data-open-chat]').forEach((b) => b.addEventListener('click', () => { chat.setAttribute('data-open', ''); b.setAttribute('aria-expanded', 'true'); greet(); input.focus(); track('chat_open'); }));
  $('[data-close-chat]', chat)?.addEventListener('click', closeChat);
  const tokens = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter((w) => w.length > 1);
  const offline = (q: string) => {
    const qt = tokens(q); const scored = kb.map((f) => { const t = tokens(f.q + ' ' + f.a); return { f, s: qt.reduce((n, w) => n + (t.some((x) => x.includes(w) || w.includes(x)) ? 1 : 0), 0) }; })
      .filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 2);
    return scored.length ? `${chat.dataset.offline}\n\n${scored.map((x) => `• ${x.f.q}\n${x.f.a}`).join('\n\n')}` : chat.dataset.none!;
  };
  const ask = async (q: string) => {
    q = q.trim(); if (!q) return; add('user', q); history.push({ role: 'user', content: q }); input.value = '';
    $('[data-chat-starters]', chat)?.remove();
    const t = add('bot', '', true); track('chat_message');
    if (!API) { await new Promise((r) => setTimeout(r, 500)); t.remove(); const a = offline(q); add('bot', a); history.push({ role: 'assistant', content: a }); return; }
    try {
      const r = await fetch(`${API}/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-10), lang: LANG, page: location.pathname }) });
      if (!r.ok) throw new Error(String(r.status));
      t.remove(); const d = add('bot', '');
      if (r.headers.get('content-type')?.includes('text/event-stream') && r.body) {
        const reader = r.body.getReader(); const dec = new TextDecoder(); let buf = ''; let full = '';
        for (;;) { const { value, done } = await reader.read(); if (done) break; buf += dec.decode(value, { stream: true }); const parts = buf.split('\n\n'); buf = parts.pop()!; for (const p of parts) { const m = p.match(/^data: (.*)$/m); if (!m || m[1] === '[DONE]') continue; try { const j = JSON.parse(m[1]); if (j.text) { full += j.text; d.textContent = full; log.scrollTop = log.scrollHeight; } } catch { /* skip */ } } }
        history.push({ role: 'assistant', content: full });
      } else { const j = await r.json(); d.textContent = j.text || ''; history.push({ role: 'assistant', content: j.text || '' }); }
    } catch { t.remove(); const a = offline(q); add('bot', a); history.push({ role: 'assistant', content: a }); }
  };
  form.addEventListener('submit', (e) => { e.preventDefault(); ask(input.value); });
  $$('[data-starter]', chat).forEach((b) => b.addEventListener('click', () => ask(b.textContent || '')));
  $$('[data-ask-chat]').forEach((b) => b.addEventListener('click', () => { chat.setAttribute('data-open', ''); greet(); ask((b as HTMLElement).dataset.askChat || ''); }));
})();

/* ---------- counters & reveal (IntersectionObserver; GSAP enhances later) ---------- */
(function observers() {
  const fmt = new Intl.NumberFormat(LANG === 'ar' ? 'ar-IL' : 'he-IL');
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return; const el = en.target as HTMLElement; io.unobserve(el);
    if (el.hasAttribute('data-count')) {
      const end = Number(el.dataset.count); const dur = reduced ? 0 : 1400; const t0 = performance.now();
      const step = (now: number) => { const p = dur ? Math.min(1, (now - t0) / dur) : 1; const v = Math.round(end * (1 - Math.pow(1 - p, 3))); el.textContent = fmt.format(v); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    } else el.classList.add('in');
  }), { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
  // Anything already on screen is shown at once (IO callbacks can lag behind first paint); the rest waits for IO.
  const vh = innerHeight;
  $$('[data-count], .reveal').forEach((el) => { const r = el.getBoundingClientRect(); if (!el.hasAttribute('data-count') && r.top < vh * 0.92 && r.bottom > 0) el.classList.add('in'); else io.observe(el); });
})();

/* ---------- calculators ---------- */
(function calculators() {
  const sal = $<HTMLInputElement>('[data-salary]'); const out = $('[data-salary-out]'); const total = $('[data-salary-total]');
  const fmt = new Intl.NumberFormat('he-IL');
  const upd = () => { if (!sal) return; const v = Number(sal.value); if (out) out.textContent = `${fmt.format(v)} ₪`; if (total) total.textContent = fmt.format(v * 12); };
  sal?.addEventListener('input', upd); upd();
  const chance = $<HTMLFormElement>('[data-chance-form]');
  chance?.addEventListener('submit', (e) => {
    e.preventDefault();
    const m = Number(($('[name=math]', chance) as HTMLInputElement).value), en = Number(($('[name=english]', chance) as HTMLInputElement).value);
    const res = $('[data-chance-result]', chance)!; const good = m >= 55 && en >= 55;
    res.textContent = good ? chance.dataset.good! : chance.dataset.talk!; res.setAttribute('data-state', good ? 'success' : 'fallback');
    track('chance_check', { good });
    setTimeout(() => openQuiz('Bagrut Calculator'), 1200);
  });
})();

/* ---------- FAQ search & certificate filter & career quiz ---------- */
(function filters() {
  const faqSearch = $<HTMLInputElement>('[data-faq-search]');
  faqSearch?.addEventListener('input', () => {
    const q = faqSearch.value.trim().toLowerCase(); let n = 0;
    $$('[data-faq-item]').forEach((it) => { const hit = !q || it.textContent!.toLowerCase().includes(q); (it as HTMLElement).hidden = !hit; if (hit) n++; });
    const none = $('[data-faq-none]'); if (none) none.hidden = n > 0;
  });
  const certSearch = $<HTMLInputElement>('[data-cert-search]'); let certCat = 'all';
  const applyCert = () => {
    const q = (certSearch?.value || '').trim().toLowerCase();
    $$('[data-cert-cat]').forEach((cat) => {
      const el = cat as HTMLElement; const show = certCat === 'all' || el.dataset.certCat === certCat; let visible = 0;
      $$('[data-course]', el).forEach((li) => { const hit = !q || li.textContent!.toLowerCase().includes(q); (li as HTMLElement).hidden = !hit; if (hit) visible++; });
      el.hidden = !show || visible === 0;
    });
  };
  certSearch?.addEventListener('input', applyCert);
  $$('[data-cert-filter]').forEach((b) => b.addEventListener('click', () => { certCat = (b as HTMLElement).dataset.certFilter!; $$('[data-cert-filter]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); applyCert(); }));
  const cq = $('[data-career-quiz]');
  if (cq) {
    const ans: Record<string, string> = {};
    $$('[data-cq-pick]', cq).forEach((b) => b.addEventListener('click', () => {
      const el = b as HTMLElement; ans[el.dataset.cqPick!] = el.dataset.value!;
      const step = Number(el.dataset.cqPick!.replace('q', ''));
      if (step === 1) { $('[data-cq-step="1"]', cq)!.hidden = true; $('[data-cq-step="2"]', cq)!.hidden = false; }
      else {
        const people = (ans.q1 === 'people' ? 1 : 0) + (ans.q2 === 'people' ? 1 : 0) >= 1 && ans.q1 === 'people';
        const key = people ? 'people' : 'office';
        $('[data-cq-step="2"]', cq)!.hidden = true; const r = $('[data-cq-step="3"]', cq)!; r.hidden = false;
        $('[data-cq-result]', r)!.textContent = cq.dataset[key === 'people' ? 'resultPeople' : 'resultOffice']!;
        $$('[data-cert-cat]').forEach((c) => c.classList.toggle('cq-highlight', (c as HTMLElement).dataset.audience === key));
        const q = $('[data-cq-step="3"] input[name=program]', cq) as HTMLInputElement | null; if (q) q.value = 'לימודי תעודה';
      }
    }));
  }
})();

/* ---------- motion & 3D, lazily ---------- */
(function lazyLayers() {
  const idle = (cb: () => void) => ('requestIdleCallback' in window ? (window as unknown as { requestIdleCallback: (c: () => void, o?: { timeout: number }) => void }).requestIdleCallback(cb, { timeout: 2500 }) : setTimeout(cb, 600));
  const saveData = (navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData;
  if (!reduced && !saveData) idle(() => { import('./enhance').catch(() => {}); });
  // hero video: loads only when motion is welcome, plays over the still photo and pauses offscreen
  const hv = $('video[data-hero-video]') as HTMLVideoElement | null;
  if (hv && !reduced && !saveData) {
    const start = () => {
      if (hv.src) return;
      hv.src = hv.dataset.heroVideo || '';
      hv.addEventListener('playing', () => hv.classList.add('is-playing'), { once: true });
      hv.addEventListener('error', () => hv.remove(), { once: true });
      hv.play().catch(() => hv.remove());
    };
    idle(start);
    new IntersectionObserver((en) => en.forEach((e) => { if (!hv.src) return; if (e.isIntersecting) hv.play().catch(() => {}); else hv.pause(); }), { threshold: 0.05 }).observe(hv);
    document.addEventListener('visibilitychange', () => { if (!hv.src) return; if (document.hidden) hv.pause(); else hv.play().catch(() => {}); });
  }
  const hero = $('[data-scene]');
  if (hero && !reduced && !saveData) {
    const params = new URLSearchParams(location.search); const force = params.get('gl');
    const canGL = (() => { try { const c = document.createElement('canvas'); return Boolean(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
    const okDevice = (navigator.hardwareConcurrency || 4) >= 4 && (navigator as unknown as { deviceMemory?: number }).deviceMemory !== 1;
    if (force !== '0' && (force === '1' || (canGL && okDevice))) idle(() => { import('./scene').then((m) => m.mount(hero)).catch(() => hero.classList.add('scene-fallback')); });
    else hero.classList.add('scene-fallback');
  } else hero?.classList.add('scene-fallback');
})();

/* ---------- misc ---------- */
(function misc() {
  // CRM booking embed: size the iframe to the form (the embed posts its document height; only its origin is trusted)
  const bf = $<HTMLIFrameElement>('[data-booking-frame]');
  if (bf) addEventListener('message', (e) => {
    if (e.origin !== bf.dataset.origin || !e.data || e.data.type !== 'hacampus-booking:height') return;
    const h = Number(e.data.height); if (h > 300 && h < 6000) bf.style.height = `${Math.ceil(h) + 8}px`;
  });
  // external-site interstitial (USA Campus): a plain link that opens in a new tab, tracked
  $$('[data-usa-link]').forEach((a) => a.addEventListener('click', () => track('usa_campus_click')));
  // button hover glow origin
  $$('.btn').forEach((b) => b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); (b as HTMLElement).style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`); (b as HTMLElement).style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`); }));
  // exit intent once per session (desktop only)
  if (matchMedia('(pointer: fine)').matches && quiz && !body.classList.contains('plan-page')) document.addEventListener('mouseleave', (e) => { if (e.clientY < 0 && !sessionStorage.getItem('hc_exit') && !quiz.hasAttribute('data-open') && !chat?.hasAttribute('data-open')) { sessionStorage.setItem('hc_exit', '1'); openQuiz('Exit Intent'); } });
})();
