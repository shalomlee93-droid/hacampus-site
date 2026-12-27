/**
 * Builds api/src/knowledge.js from the site's verified content so the AI advisor can only say what the site says.
 * Run after editing src/content/*.ts:  node scripts/export-knowledge.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { build } from 'esbuild';
const require = createRequire(import.meta.url);

const bundle = await build({
  stdin: { contents: `export { he } from './src/content/he.ts'; export { ar } from './src/content/ar.ts'; export { site } from './src/config/site.ts';`, resolveDir: process.cwd(), loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', define: { 'import.meta.env.PUBLIC_API_BASE': '""', 'import.meta.env.PUBLIC_TURNSTILE_SITE_KEY': '""', 'import.meta.env.PUBLIC_GA4_ID': '""', 'import.meta.env.PUBLIC_META_PIXEL_ID': '""' },
  alias: { '@': './src' },
});
const mod = await import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].text).toString('base64'));
const pick = (c, lang) => ({
  about: { title: c.about.title, text: [c.about.p1, c.about.p2], values: c.about.values, disclaimer: c.about.disclaimer },
  contact: { phone: mod.site.phone.display, whatsapp: mod.site.whatsapp, email: mod.site.email, branches: mod.site.branches.map((b) => ({ name: b.name[lang], address: b.address[lang] })), consultation: { minutes: 30, days: mod.site.consultation.days[lang], hours: mod.site.consultation.hours, bookingPage: lang === 'ar' ? '/ar/booking/' : '/booking/' }, studentsPortal: mod.site.external.studentsPortal },
  partners: mod.site.partners.map((p) => p.name[lang]),
  highlights: { hero: c.home.hero.bullets, time: c.home.time.compare, week: c.home.time.week, money: { saved: c.home.money.saved, tuition: c.home.money.tuitionSub + ' – ' + c.home.money.tuitionText }, subjects: c.home.experience.subjects, teachingSpecs: c.home.experience.specs, process: c.home.process.steps },
  programs: c.programs.map((p) => ({ title: p.title, url: (lang === 'ar' ? '/ar' : '') + `/courses/${p.slug}/`, duration: p.duration, summary: p.summary, facts: p.facts, forWhom: p.forWhom, objectives: p.objectives, admission: p.admission, curriculum: p.curriculum, format: p.format, partnerNote: p.partnerNote, afterwards: p.afterwards, faq: p.faq })),
  certificates: c.certificates.map((k) => ({ title: k.title, short: k.short, courses: k.courses })),
  certificatesNote: c.certificatesPage.note,
  faq: c.faq,
  usaCampus: { title: c.home.usa.title, text: c.home.usa.text, points: c.home.usa.points, site: mod.site.external.usaCampus },
});
const knowledge = { he: pick(mod.he, 'he'), ar: pick(mod.ar, 'ar') };
const tpl = readFileSync('api/src/knowledge.js', 'utf8').replace(/export const KNOWLEDGE = [\s\S]*$/, `export const KNOWLEDGE = ${JSON.stringify(knowledge)};\n`);
writeFileSync('api/src/knowledge.js', tpl);
console.log('knowledge.js written:', (tpl.length / 1024).toFixed(0), 'KB');
