/**
 * "My personal plan": turns a visitor's answers into one recommended program, one alternative and the reasons.
 * Pure and deterministic. It never decides admission – it only points to the program whose own page describes
 * the visitor's situation. Texts live in src/content (plan.why), keyed by what `recommend` returns.
 */
export const GOALS = ['ba', 'teaching', 'certificate'];
export const PLAN_STORE = 'hc_plan';

/** Accept whatever is in storage and keep only known values. */
export function cleanAnswers(raw) {
  const a = raw && typeof raw === 'object' ? raw : {};
  const bool = (v) => (typeof v === 'boolean' ? v : undefined);
  return {
    name: String(a.name ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 60),
    goal: GOALS.includes(a.goal) ? a.goal : undefined,
    degree: bool(a.degree),
    bagrut: a.bagrut === 'full' || a.bagrut === 'partial' ? a.bagrut : undefined,
    service: bool(a.service),
    age: [0, 1, 2].includes(a.age) ? a.age : undefined,
  };
}

/** The questions that must be answered before a plan can be built, in page order. */
export function missingAnswers(a) {
  const out = [];
  if (!a.goal) out.push('goal');
  // "teaching" splits into two different programs, so the degree question is mandatory there
  if (a.goal === 'teaching' && a.degree === undefined) out.push('degree');
  if (a.degree !== true && !a.bagrut) out.push('bagrut');
  return out;
}

export function recommend(a) {
  if (missingAnswers(a).length) return null;
  const degree = a.degree === true;
  const partial = !degree && a.bagrut === 'partial';
  let main, alt;
  if (a.goal === 'certificate') { main = 'certificate-advanced'; alt = degree ? 'teaching-conversion' : 'ba-multidisciplinary'; }
  else if (a.goal === 'teaching') {
    main = degree ? 'teaching-conversion' : 'ba-teaching';
    alt = degree || partial ? 'certificate-advanced' : 'bed-education';
  } else {
    main = a.service ? 'security-forces' : 'ba-multidisciplinary';
    alt = degree ? 'teaching-conversion' : partial ? 'certificate-advanced' : a.service ? 'ba-multidisciplinary' : 'ba-teaching';
  }
  const why = [main];
  if (!degree && a.bagrut === 'full' && main.startsWith('ba-')) why.push('bagrutFull');
  if (partial) why.push('bagrutPartial');
  if (partial && a.age === 2) why.push('prep30');
  if (a.service && main !== 'security-forces') why.push('service');
  return { main, alt, why };
}
