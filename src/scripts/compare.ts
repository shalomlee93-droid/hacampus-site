/** Program comparison page: which columns are visible, mirrored in ?p= so the comparison can be shared. */
import { parseSelection, toggle } from '@/lib/compare.js';
import { cleanAnswers, recommend, PLAN_STORE } from '@/lib/plan.js';
import { track } from './app';

const root = document.querySelector<HTMLElement>('[data-compare]');
if (root) {
  const picks = Array.from(root.querySelectorAll<HTMLElement>('[data-pick]')); const known = picks.map((b) => b.dataset.pick!);
  const hint = root.querySelector<HTMLElement>('[data-hint]')!, table = root.querySelector('table')!;
  let sel = parseSelection(new URLSearchParams(location.search).get('p'), known, root.dataset.fallback!.split(','));

  const render = () => {
    picks.forEach((b) => b.setAttribute('aria-pressed', String(sel.includes(b.dataset.pick!))));
    root.querySelectorAll<HTMLElement>('[data-col]').forEach((el) => { el.hidden = !sel.includes(el.dataset.col!); });
    table.style.setProperty('--n', String(sel.length));
  };
  picks.forEach((b) => b.addEventListener('click', () => {
    const next = toggle(sel, b.dataset.pick!);
    hint.textContent = next === sel ? hint.dataset.limit! : hint.dataset.text!;
    if (next === sel) return;
    sel = next; render();
    const u = new URL(location.href); u.search = `?p=${sel.join(',')}`; history.replaceState(history.state, '', u);
    track('compare', { programs: sel.join(',') });
  }));
  const copy = root.querySelector<HTMLButtonElement>('[data-copy]')!; const label = copy.textContent!;
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(`${location.origin}${location.pathname}?p=${sel.join(',')}`); copy.textContent = copy.dataset.done!; setTimeout(() => (copy.textContent = label), 1800); } catch { /* clipboard blocked */ }
  });
  try {
    const mine = recommend(cleanAnswers(JSON.parse(localStorage.getItem(PLAN_STORE) || 'null')))?.main;
    if (mine) root.querySelector<HTMLElement>(`th[data-col="${mine}"] [data-yours]`)!.hidden = false;
  } catch { /* no plan on this device */ }
  render();
}
