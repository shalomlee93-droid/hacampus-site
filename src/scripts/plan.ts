/** Personal plan page: answers → sheet. Rules in src/lib/plan.js; the Bagrut average comes from the calculator's own storage. */
import { cleanAnswers, missingAnswers, recommend, PLAN_STORE, type PlanAnswers } from '@/lib/plan.js';
import { calculate } from '@/lib/bagrut.js';
import { track } from './app';

interface I18n {
  sheetTitle: string; sheetTitleFor: string; sub: string; oneMore: string; shareIntro: string; unitsTpl: string; compare: string;
  lines: { program: string; duration: string; average: string; answers: string; page: string };
  programs: Record<string, { title: string; duration: string; crm: string }>;
}
const read = (k: string): unknown => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };

const root = document.querySelector<HTMLElement>('[data-plan]');
if (root) init(root);

function init(root: HTMLElement) {
  const q = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const all = (s: string) => root.querySelectorAll<HTMLElement>(s);
  const t = JSON.parse(q('[data-plan-i18n]').textContent!) as I18n;
  const form = q<HTMLFormElement>('[data-plan-form]'), result = q('[data-plan-result]'), lead = q<HTMLFormElement>('#plan-lead');
  const attached = document.createElement('input'); attached.type = 'hidden'; attached.name = 'message'; lead.append(attached);
  let answers: PlanAnswers = cleanAnswers(read(PLAN_STORE));

  /** What the Bagrut calculator remembers on this device, if it holds at least one grade. */
  function bagrut() {
    const s = read('hc_bagrut') as { sector?: string; degree?: boolean; rows?: [string, string, string][] } | null;
    if (!s || !Array.isArray(s.rows)) return null;
    const r = calculate(s.rows.map(([name, units, grade], i) => ({ id: String(i), name, units, grade })), s.sector === 'arab' ? 'arab' : 'jewish');
    return r.subjects.length ? { ...r, degree: s.degree === true } : null;
  }

  const picked = (n: string) => form.querySelector<HTMLInputElement>(`[name=${n}]:checked`)?.value;
  function fill(a: PlanAnswers) {
    const yn = (v?: boolean) => (v === undefined ? undefined : v ? 'yes' : 'no');
    const v: Record<string, string | undefined> = { goal: a.goal, degree: yn(a.degree), bagrut: a.bagrut, service: yn(a.service), age: a.age?.toString() };
    form.querySelectorAll<HTMLInputElement>('input[type=radio]').forEach((i) => { i.checked = v[i.name] === i.value; });
    form.querySelector<HTMLInputElement>('[name=name]')!.value = a.name;
    syncBagrut();
  }
  function collect(): PlanAnswers {
    const yn = (v?: string) => (v === undefined ? undefined : v === 'yes');
    const age = picked('age');
    return cleanAnswers({ name: form.querySelector<HTMLInputElement>('[name=name]')!.value, goal: picked('goal'), degree: yn(picked('degree')), bagrut: picked('bagrut'), service: yn(picked('service')), age: age === undefined ? undefined : Number(age) });
  }
  // a degree holder is not asked about the Bagrut
  function syncBagrut() { q('[data-q=bagrut]').hidden = picked('degree') === 'yes'; }
  function mark(missing: string[]) {
    all('[data-q]').forEach((f) => { const on = missing.includes(f.dataset.q!); f.toggleAttribute('data-missing', on); f.querySelector<HTMLElement>('.err')!.hidden = !on; });
  }
  const show = (attr: string, keys: string[]) => all(`[data-${attr}]`).forEach((el) => { el.hidden = !keys.includes(el.getAttribute(`data-${attr}`)!); });

  function builder(missing: string[] = [], focus = false) {
    result.hidden = true; form.hidden = false; fill(answers); mark(missing);
    q('[data-builder-sub]').textContent = missing.length ? t.oneMore : t.sub;
    if (focus) { q('[data-builder-title]').focus({ preventScroll: true }); form.scrollIntoView({ block: 'start' }); }
  }

  function sheet(focus = false) {
    const r = recommend(answers); if (!r) return builder(missingAnswers(answers), focus);
    const p = t.programs[r.main], b = bagrut();
    q('[data-sheet-title]').textContent = answers.name ? t.sheetTitleFor.replace('{name}', () => answers.name) : t.sheetTitle;
    q('[data-date]').textContent = new Intl.DateTimeFormat('he-IL', { day: 'numeric', month: 'numeric', year: 'numeric' }).format(new Date());
    show('for', [r.main]); show('why', r.why); show('alt', [r.alt]);
    // the average only matters when admission rests on the Bagrut
    q('[data-avg-block]').hidden = answers.degree === true;
    q('[data-has-avg]').hidden = !b; q('[data-no-avg]').hidden = !!b;
    if (b) {
      q('[data-plan-avg]').textContent = b.average.toFixed(2); q('[data-plan-units]').textContent = t.unitsTpl.replace('{n}', String(b.totalUnits));
      q('[data-avg-mismatch]').hidden = !(answers.bagrut === 'full' && !b.complete);
    }
    q<HTMLAnchorElement>('[data-plan-compare]').href = `${t.compare}?p=${r.main},${r.alt}`;

    const avg = b && !answers.degree ? `${t.lines.average}: ${b.average.toFixed(2)} (${t.unitsTpl.replace('{n}', String(b.totalUnits))})` : '';
    const base = [`${t.lines.program}: ${p.title}`, `${t.lines.duration}: ${p.duration}`];
    // shared with family: no name, no answers, no grades
    q<HTMLAnchorElement>('[data-plan-share]').href = `https://wa.me/?text=${encodeURIComponent([t.shareIntro, ...base, `${t.lines.page}: ${location.origin}${location.pathname}`].join('\n'))}`;
    // attached to the inquiry the visitor sends to an advisor
    const said = Array.from(form.querySelectorAll<HTMLInputElement>('input[type=radio]:checked')).filter((i) => !i.closest<HTMLElement>('[data-q]')!.hidden)
      .map((i) => `${i.closest('fieldset')!.querySelector('legend')!.textContent!.replace(/\s*\([^)]*\)/, '').trim()} ${i.closest('label')!.textContent!.trim()}`);
    attached.value = [...base, avg, `${t.lines.answers}: ${said.join('; ')}`].filter(Boolean).join(' | ');
    lead.dataset.program = p.crm;
    const name = lead.querySelector<HTMLInputElement>('[name=full_name]')!; if (!name.value) name.value = answers.name;

    form.hidden = true; result.hidden = false;
    if (focus) { q('[data-sheet-title]').focus({ preventScroll: true }); result.scrollIntoView({ block: 'start' }); }
    return r;
  }

  form.addEventListener('change', (e) => {
    syncBagrut();
    const f = (e.target as HTMLElement).closest<HTMLElement>('[data-q]'); if (f) { f.removeAttribute('data-missing'); f.querySelector<HTMLElement>('.err')!.hidden = true; }
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    answers = collect(); const missing = missingAnswers(answers); mark(missing);
    if (missing.length) { form.querySelector<HTMLInputElement>(`[name=${missing[0]}]`)!.focus(); return; }
    try { localStorage.setItem(PLAN_STORE, JSON.stringify(answers)); } catch { /* private mode: the plan still shows */ }
    const r = sheet(true); if (r) track('plan_built', { program: r.main });
  });
  q('[data-plan-edit]').addEventListener('click', () => builder([], true));
  q('[data-plan-clear]').addEventListener('click', () => { try { localStorage.removeItem(PLAN_STORE); } catch { /* ignore */ } answers = cleanAnswers(null); lead.reset(); attached.value = ''; builder([], true); });
  q('[data-plan-print]').addEventListener('click', () => { track('plan_print'); print(); });
  q('[data-plan-share]').addEventListener('click', () => track('plan_share'));

  // what the calculator already knows fills the gaps, never overrides an answer
  const b = bagrut();
  if (b) { if (answers.degree === undefined && b.degree) answers.degree = true; if (!answers.bagrut) answers.bagrut = b.complete ? 'full' : 'partial'; }
  fill(answers);
  if (answers.goal) { const m = missingAnswers(answers); if (m.length) builder(m); else sheet(); }
}
