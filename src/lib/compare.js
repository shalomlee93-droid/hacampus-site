/** Selection rules of the program comparison (/compare/?p=slug,slug): two or three known programs, no repeats. */
export const MIN = 2;
export const MAX = 3;

export function parseSelection(param, known, fallback) {
  const wanted = String(param ?? '').split(',').map((s) => s.trim());
  const picked = [...new Set(wanted)].filter((s) => known.includes(s)).slice(0, MAX);
  for (const s of [...fallback, ...known]) { if (picked.length >= MIN) break; if (known.includes(s) && !picked.includes(s)) picked.push(s); }
  return picked;
}

/** Toggle one program; returns the same array when the change would break the 2–3 limit. */
export function toggle(selected, slug) {
  if (selected.includes(slug)) return selected.length > MIN ? selected.filter((s) => s !== slug) : selected;
  return selected.length < MAX ? [...selected, slug] : selected;
}
