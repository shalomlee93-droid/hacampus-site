/**
 * Bagrut weighted-average engine – plain JS so the same file runs in the browser bundle and in `node --test`.
 *
 * The rules reproduce, exactly, the backend of the calculator the old site served at /bagrut/ (verified against
 * its live responses on 28 Dec 2026; see tests/bagrut.test.mjs for the recorded cases):
 *   • weighted average = Σ units × (grade + bonus) / Σ units, shown with 2 decimals;
 *   • bonus, only for a grade of 60 or more:  5 units → maths +35, "enhanced" subjects +25, every other subject +20;
 *                                            4 units → maths/English +12.5, every other subject +10;
 *                                            1–3 or 10 units → no bonus;
 *   • mandatory subjects per sector are always counted; electives are dropped when that raises the average,
 *     as long as at least 20 units remain (below 20 units in total, everything is counted);
 *   • the Hebrew-language subject (הבעה עברית / עברית) taken at 3 units may be counted as 2 when that raises the average.
 * Nothing here is an admission promise: universities and colleges publish their own bonus tables.
 */

export const MIN_UNITS = 20;
export const BONUS_MIN_GRADE = 60;
/** Passing grade; only used for the "complete" check (the old calculator had no such check). */
export const PASS_GRADE = 55;
export const UNIT_OPTIONS = [1, 2, 3, 4, 5, 10];

/** Canonical (Hebrew) subject names the rules key on. */
export const MATH = 'מתמטיקה';
export const ENGLISH = 'אנגלית';
export const HEBREW_EXPRESSION = 'הבעה עברית';
export const HEBREW = 'עברית';
export const ARABIC = 'ערבית';

/** 5-unit subjects that get +25 (everything else that is not maths gets +20). */
export const ENHANCED_25 = new Set([ENGLISH, 'היסטוריה', 'ספרות', 'תנ"ך', 'פיזיקה', 'כימיה', 'ביולוגיה', ARABIC, 'מורשת דת ואסלאם']);

export const SECTORS = /** @type {const} */ ({
  jewish: { mandatory: [MATH, ENGLISH, HEBREW_EXPRESSION, 'היסטוריה', 'אזרחות'], reducible: HEBREW_EXPRESSION },
  arab: { mandatory: [MATH, ENGLISH, ARABIC, HEBREW, 'היסטוריה', 'אזרחות'], reducible: HEBREW },
});

/** Subject catalogue: canonical name, Arabic label, default units for the sector template. */
export const SUBJECTS = [
  { he: MATH, ar: 'الرياضيات' },
  { he: ENGLISH, ar: 'الإنجليزية' },
  { he: HEBREW_EXPRESSION, ar: 'التعبير العبري' },
  { he: HEBREW, ar: 'العبرية' },
  { he: ARABIC, ar: 'العربية' },
  { he: 'היסטוריה', ar: 'التاريخ' },
  { he: 'אזרחות', ar: 'المدنيات' },
  { he: 'ספרות', ar: 'الأدب' },
  { he: 'תנ"ך', ar: 'التوراة' },
  { he: 'מורשת דת ואסלאם', ar: 'التربية الدينية الإسلامية' },
  { he: 'פיזיקה', ar: 'الفيزياء' },
  { he: 'כימיה', ar: 'الكيمياء' },
  { he: 'ביולוגיה', ar: 'الأحياء' },
  { he: 'מדעי המחשב', ar: 'علوم الحاسوب' },
  { he: 'גיאוגרפיה', ar: 'الجغرافيا' },
  { he: 'אמנות', ar: 'الفنون' },
  { he: 'קולנוע', ar: 'السينما' },
  { he: 'תקשורת', ar: 'الإعلام' },
  { he: 'פסיכולוגיה', ar: 'علم النفس' },
  { he: 'סוציולוגיה', ar: 'علم الاجتماع' },
  { he: 'כלכלה', ar: 'الاقتصاد' },
  { he: 'ניהול עסקי', ar: 'إدارة الأعمال' },
  { he: 'מכניקה', ar: 'الميكانيكا' },
  { he: 'חשמל', ar: 'الكهرباء' },
  { he: 'עיצוב', ar: 'التصميم' },
  { he: 'חינוך גופני', ar: 'التربية البدنية' },
  { he: 'מערכות בריאות', ar: 'الأنظمة الصحية' },
  { he: 'מדעי הטכנולוגיה', ar: 'العلوم التكنولوجية' },
];

/** Default rows per sector (the old calculator's starting template). */
export const TEMPLATES = {
  jewish: [[MATH, 4], [ENGLISH, 4], [HEBREW_EXPRESSION, 2], ['היסטוריה', 2], ['אזרחות', 2]],
  arab: [[MATH, 4], [ENGLISH, 4], [ARABIC, 3], [HEBREW, 3], ['היסטוריה', 2], ['אזרחות', 2]],
};

/** Map any label (Hebrew canonical or Arabic) back to the canonical Hebrew name; unknown names pass through. */
export function canonical(name) {
  const n = String(name || '').trim().replace(/[״”]/g, '"');
  if (!n) return '';
  const hit = SUBJECTS.find((s) => s.he === n || s.ar === n);
  return hit ? hit.he : n;
}

export function bonusFor(name, units, grade) {
  if (!(grade >= BONUS_MIN_GRADE)) return 0;
  if (units === 5) return name === MATH ? 35 : ENHANCED_25.has(name) ? 25 : 20;
  if (units === 4) return name === MATH || name === ENGLISH ? 12.5 : 10;
  return 0;
}

/**
 * @param {{ id: string, name: string, units: number|string, grade: number|string }[]} rows
 * @param {'jewish'|'arab'} sector
 */
export function calculate(rows, sector = 'jewish') {
  const sec = SECTORS[sector] || SECTORS.jewish;
  const subjects = rows
    .map((r) => ({ id: r.id, name: canonical(r.name), units: Number(r.units) || 0, grade: r.grade === '' || r.grade == null ? NaN : Number(r.grade) }))
    .filter((s) => s.name && s.units > 0 && s.grade >= 0 && s.grade <= 100)
    .map((s) => ({ ...s, bonus: bonusFor(s.name, s.units, s.grade), mandatory: sec.mandatory.includes(s.name), belowMin: s.grade < BONUS_MIN_GRADE && (s.units === 4 || s.units === 5) }));

  const mandatory = subjects.filter((s) => s.mandatory);
  const electives = subjects.filter((s) => !s.mandatory);
  const reducible = mandatory.find((s) => s.name === sec.reducible && s.units === 3) || null;

  const score = (set, reduce) => {
    let units = 0, sum = 0;
    for (const s of set) { const u = reduce && s === reducible ? 2 : s.units; units += u; sum += u * (s.grade + s.bonus); }
    return { units, avg: units ? sum / units : 0 };
  };

  // Everything counted is the floor; below MIN_UNITS nothing may be dropped.
  const all = score(subjects, false);
  let best = { set: subjects, reduce: false, ...all };
  const consider = (set) => {
    for (const reduce of reducible ? [false, true] : [false]) {
      const r = score(set, reduce);
      if (r.units < MIN_UNITS && all.units >= MIN_UNITS) continue;
      // on a tie the old calculator keeps the set with more units
      if (r.avg > best.avg + 1e-9 || (Math.abs(r.avg - best.avg) <= 1e-9 && r.units > best.units)) best = { set, reduce, ...r };
    }
  };
  if (all.units >= MIN_UNITS) {
    if (electives.length <= 16) {
      for (let mask = 0; mask < 1 << electives.length; mask++) consider([...mandatory, ...electives.filter((_, i) => mask & (1 << i))]);
    } else {
      // Too many electives for brute force: drop the weakest contributions one at a time (greedy, same constraint).
      let set = [...subjects];
      for (;;) {
        consider(set);
        const cur = score(set, best.reduce).avg;
        const drop = set.filter((s) => !s.mandatory).sort((a, b) => a.grade + a.bonus - (b.grade + b.bonus))[0];
        if (!drop || drop.grade + drop.bonus >= cur) break;
        set = set.filter((s) => s !== drop);
      }
    }
  } else consider(subjects);

  const used = new Set(best.set.map((s) => s.id));
  const passedUnits = subjects.filter((s) => s.grade >= PASS_GRADE).reduce((n, s) => n + s.units, 0);
  const failedMandatory = mandatory.filter((s) => s.grade < PASS_GRADE).map((s) => s.name);
  return {
    average: best.units ? Math.round(best.avg * 100) / 100 : 0,
    totalUnits: best.units,
    complete: passedUnits >= MIN_UNITS && !failedMandatory.length && sec.mandatory.every((m) => subjects.some((s) => s.name === m)),
    failedMandatory,
    missingMandatory: sec.mandatory.filter((m) => !subjects.some((s) => s.name === m)),
    reducedId: best.reduce && reducible ? reducible.id : null,
    subjects: subjects.map((s) => ({ id: s.id, name: s.name, units: s.units, grade: s.grade, bonus: s.bonus, mandatory: s.mandatory, belowMin: s.belowMin,
      status: !used.has(s.id) ? 'dropped' : best.reduce && reducible && s.id === reducible.id ? 'reduced' : 'in' })),
  };
}
