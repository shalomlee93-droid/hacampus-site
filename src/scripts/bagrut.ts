/**
 * Bagrut calculator page: rows in, weighted average + breakdown + recommendation out, recalculated on every input.
 * The rules live in src/lib/bagrut.js (shared with the node tests); this file is only DOM wiring.
 */
import { calculate, canonical, SECTORS, SUBJECTS, TEMPLATES } from '@/lib/bagrut.js';
import { track } from './app';

type Sector = 'jewish' | 'arab';
type RecKey = 'full' | 'partial' | 'degree';
interface Runtime {
  lang: 'he' | 'ar'; defaultSector: Sector; sectors: Record<Sector, string>;
  status: { in: string; dropped: string; reduced: string; belowMin: string }; complete: string; partial: string; empty: string;
  unitsTpl: string; missingTpl: string; failedTpl: string; invalidGrade: string; table: Record<string, string>; remove: string;
  rec: Record<RecKey, { title: string; text: string; cta: string; href: string; program: string }>;
  shareIntro: string; shareLines: { average: string; units: string; sector: string; subjects: string; recommendation: string; page: string };
  copied: string; copy: string; labels: Record<string, string>;
}
const STORE = 'hc_bagrut';

const root = document.querySelector<HTMLElement>('[data-bagrut]');
if (root) init(root);

function init(root: HTMLElement) {
  const t: Runtime = JSON.parse(root.querySelector('[data-bagrut-i18n]')!.textContent || '{}');
  const q = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const rowsEl = q('[data-rows]');
  const tpl = q<HTMLTemplateElement>('[data-row-template]');
  const degree = q<HTMLInputElement>('[data-degree]');
  const avgEl = q('[data-avg]'), unitsEl = q('[data-units]'), compChip = q('[data-complete-chip]'), compEl = q('[data-complete]');
  const missingEl = q('[data-missing]'), emptyEl = q('[data-empty]'), breakdown = q('[data-breakdown]'), tableEl = q('[data-table]');
  const rec = q('[data-rec]'), recTitle = q('[data-rec-title]'), recText = q('[data-rec-text]'), recCta = q<HTMLAnchorElement>('[data-rec-cta]'), recCtaText = q('[data-rec-cta-text]');
  const share = q<HTMLAnchorElement>('[data-share]'), copyBtn = q<HTMLButtonElement>('[data-copy]');
  const WA = document.body.dataset.wa || '';
  const label = (he: string) => t.labels[he] ?? he;
  let sector: Sector = t.defaultSector;
  let nextId = 1, tracked = false, shareText = '';

  const rowOf = (el: Element) => el.closest<HTMLElement>('[data-row]')!;
  const readRows = () => Array.from(rowsEl.querySelectorAll<HTMLElement>('[data-row]')).map((r) => ({
    id: r.dataset.id || (r.dataset.id = String(nextId++)),
    name: (r.querySelector<HTMLInputElement>('[name=subject]')!).value,
    units: (r.querySelector<HTMLSelectElement>('[name=units]')!).value,
    grade: (r.querySelector<HTMLInputElement>('[name=grade]')!).value,
  }));

  function addRow(name = '', units = 4, grade = '') {
    const node = (tpl.content.firstElementChild as HTMLElement).cloneNode(true) as HTMLElement;
    node.querySelector<HTMLInputElement>('[name=subject]')!.value = name ? label(name) : '';
    node.querySelector<HTMLSelectElement>('[name=units]')!.value = String(units);
    node.querySelector<HTMLInputElement>('[name=grade]')!.value = grade;
    rowsEl.appendChild(node);
    return node;
  }
  function setSector(s: Sector, fill = true) {
    sector = s;
    root.querySelectorAll<HTMLElement>('[data-sector]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sector === s)));
    if (fill) {
      // never drop what the visitor typed; only add the sector's mandatory subjects that are missing
      const have = new Set(readRows().map((r) => canonical(r.name)));
      for (const [name, units] of TEMPLATES[s] as [string, number][]) if (!have.has(name)) addRow(name, units);
    }
    update();
  }
  function reset() {
    rowsEl.innerHTML = '';
    for (const [name, units] of TEMPLATES[sector] as [string, number][]) addRow(name, units);
    degree.checked = false;
    update();
  }

  function update() {
    const rows = readRows();
    const r = calculate(rows, sector);
    const mand = new Set((SECTORS[sector].mandatory as readonly string[]));
    rowsEl.querySelectorAll<HTMLElement>('[data-row]').forEach((el) => el.classList.toggle('mand', mand.has(canonical(el.querySelector<HTMLInputElement>('[name=subject]')!.value))));
    const any = r.subjects.length > 0;
    avgEl.textContent = any ? r.average.toFixed(2) : '—';
    unitsEl.textContent = t.unitsTpl.replace('{n}', String(r.totalUnits));
    emptyEl.hidden = any;
    compChip.hidden = !any; compChip.setAttribute('data-state', r.complete ? 'full' : 'partial'); compEl.textContent = r.complete ? t.complete : t.partial;
    const notes: string[] = [];
    if (r.missingMandatory.length) notes.push(t.missingTpl.replace('{list}', r.missingMandatory.map(label).join(', ')));
    if (r.failedMandatory.length) notes.push(t.failedTpl.replace('{list}', r.failedMandatory.map(label).join(', ')));
    missingEl.hidden = !any || !notes.length; missingEl.textContent = notes.join(' · ');
    // out-of-range grades are left out of the average, so say so on the field itself
    rowsEl.querySelectorAll<HTMLInputElement>('[name=grade]').forEach((g) => {
      const bad = !g.validity.valid && (g.validity.badInput || g.validity.rangeOverflow || g.validity.rangeUnderflow);
      g.setAttribute('aria-invalid', String(bad)); g.title = bad ? t.invalidGrade : '';
    });
    breakdown.hidden = !any;
    tableEl.innerHTML = r.subjects.map((s) => {
      const units = s.status === 'reduced' ? `2 <small>(${s.units})</small>` : String(s.units);
      const warn = s.belowMin ? `<span class="warn">${t.status.belowMin}</span>` : '';
      return `<tr data-status="${s.status}"><td>${esc(label(s.name))}</td><td class="n">${units}</td><td class="n">${s.grade}</td><td class="n">${s.bonus ? '+' + s.bonus : '—'}${warn}</td><td><span class="st">${t.status[s.status as 'in' | 'dropped' | 'reduced']}</span></td></tr>`;
    }).join('');
    // recommendation
    const key: RecKey = degree.checked ? 'degree' : r.complete ? 'full' : 'partial';
    const rc = t.rec[key];
    rec.hidden = !any;
    recTitle.textContent = rc.title; recText.textContent = rc.text; recCtaText.textContent = rc.cta; recCta.href = rc.href;
    // share text for WhatsApp / clipboard
    const lines = [t.shareIntro, `${t.shareLines.average}: ${r.average.toFixed(2)} (${t.unitsTpl.replace('{n}', String(r.totalUnits))})`, `${t.shareLines.sector}: ${t.sectors[sector]}`,
      `${t.shareLines.subjects}: ${r.subjects.map((s) => `${label(s.name)} ${s.units} – ${s.grade}${s.bonus ? ` (+${s.bonus})` : ''}`).join(', ')}`,
      `${t.shareLines.recommendation}: ${rc.title}`, `${t.shareLines.page}: ${location.origin}${location.pathname}`];
    shareText = lines.join('\n');
    share.href = `https://wa.me/${WA}?text=${encodeURIComponent(shareText)}`;
    share.dataset.program = rc.program;
    if (any && !tracked) { tracked = true; track('bagrut_calc', { sector }); }
    try { localStorage.setItem(STORE, JSON.stringify({ sector, degree: degree.checked, rows: rows.map((x) => [x.name, x.units, x.grade]) })); } catch { /* private mode */ }
  }

  // events
  rowsEl.addEventListener('input', update);
  rowsEl.addEventListener('change', update);
  rowsEl.addEventListener('click', (e) => { const b = (e.target as Element).closest('[data-remove]'); if (!b) return; rowOf(b).remove(); update(); });
  rowsEl.addEventListener('keydown', (e) => {
    // Enter in the last grade field adds the next row, like a spreadsheet
    if (e.key !== 'Enter' || !(e.target as HTMLElement).matches('[name=grade]')) return;
    e.preventDefault(); const last = rowsEl.lastElementChild === rowOf(e.target as Element);
    if (last) addRow().querySelector<HTMLInputElement>('[name=subject]')!.focus();
  });
  q('[data-add]').addEventListener('click', () => { addRow().querySelector<HTMLInputElement>('[name=subject]')!.focus(); update(); });
  q('[data-reset]').addEventListener('click', reset);
  degree.addEventListener('change', update);
  root.querySelectorAll<HTMLElement>('[data-sector]').forEach((b) => b.addEventListener('click', () => setSector(b.dataset.sector as Sector)));
  share.addEventListener('click', () => track('bagrut_share', { sector, program: share.dataset.program || '' }));
  copyBtn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(shareText); copyBtn.textContent = t.copied; setTimeout(() => (copyBtn.textContent = t.copy), 1800); track('bagrut_copy', {}); } catch { /* clipboard blocked */ }
  });

  // restore a previous session on this device
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || 'null') as { sector: Sector; degree: boolean; rows: [string, string, string][] } | null;
    if (saved && Array.isArray(saved.rows) && saved.rows.length) {
      rowsEl.innerHTML = '';
      saved.rows.forEach(([name, units, grade]) => { const n = addRow('', Number(units) || 4, grade); n.querySelector<HTMLInputElement>('[name=subject]')!.value = label(canonical(name)); });
      degree.checked = !!saved.degree;
      setSector(saved.sector === 'arab' ? 'arab' : 'jewish', false);
      return;
    }
  } catch { /* ignore */ }
  update();
}

function esc(s: string) { return s.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]!); }
// keep the subject catalogue referenced so the datalist and the engine never drift apart
void SUBJECTS;
