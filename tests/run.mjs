/**
 * Static checks over the built site (dist/). Run after `astro build`:
 *   every page has a title, description, canonical, hreflang he+ar+x-default, exactly one h1, lang/dir,
 *   JSON-LD parses, images have alt, internal links resolve, both languages have the same set of pages,
 *   no leftover English UI, sitemap lists every indexable page.
 */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
if (!existsSync(dist)) { console.error('dist/ missing – run `npm run build` first'); process.exit(1); }
const pages = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith('.html') && !p.includes('/bagrut/')) pages.push(p); } })(dist);

let fails = 0; const warn = [];
const fail = (p, msg) => { fails++; console.error(`✗ ${relative(dist, p)}: ${msg}`); };
const routeOf = (p) => '/' + relative(dist, p).replace(/index\.html$/, '').replace(/\.html$/, '');
const routes = new Set(pages.map(routeOf));
const exists = (href) => {
  const clean = href.split(/[?#]/)[0];
  if (!clean.startsWith('/')) return true;
  const file = join(dist, clean);
  return existsSync(file) || existsSync(join(file, 'index.html')) || existsSync(file.replace(/\/$/, '') + '.html') || existsSync(file.replace(/\/$/, '') + '/index.html');
};

for (const p of pages) {
  const html = readFileSync(p, 'utf8');
  const route = routeOf(p);
  const isAr = route === '/ar/' || route.startsWith('/ar/');
  const get = (re) => (html.match(re) || [])[1];
  if (!get(/<title>([^<]+)<\/title>/)) fail(p, 'no <title>');
  if (!get(/<meta name="description" content="([^"]+)"/)) fail(p, 'no description');
  if (!/<link rel="canonical"/.test(html)) fail(p, 'no canonical');
  for (const hl of ['he', 'ar', 'x-default']) if (!html.includes(`hreflang="${hl}"`)) fail(p, `no hreflang ${hl}`);
  const h1s = (html.match(/<h1[\s>]/g) || []).length; if (h1s !== 1) fail(p, `${h1s} h1 elements`);
  if (!html.includes(`<html lang="${isAr ? 'ar' : 'he'}" dir="rtl"`)) fail(p, 'wrong html lang/dir');
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch { fail(p, 'invalid JSON-LD'); } }
  for (const m of html.matchAll(/<img\b[^>]*>/g)) if (!/\balt(=|\s|>)/.test(m[0])) fail(p, `img without alt: ${m[0].slice(0, 80)}`);
  for (const m of html.matchAll(/\b(?:href|src)="(\/[^"]*)"/g)) { const h = m[1]; if (h.startsWith('//')) continue; if (!exists(h)) fail(p, `broken internal link ${h}`); }
  // the other language must have the same page
  const twin = isAr ? route.replace(/^\/ar\/?/, '/') : '/ar' + route;
  if (!routes.has(twin) && !routes.has(twin.replace(/\/$/, '')) && !route.includes('404')) fail(p, `no ${isAr ? 'Hebrew' : 'Arabic'} twin (${twin})`);
  // stray English UI labels (outside attributes/scripts)
  const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
  for (const w of [' Submit ', ' Read more', ' Learn more', ' Contact us', ' Loading', 'Lorem ipsum', 'undefined', 'NaN', '[object']) if (text.includes(w)) fail(p, `English/placeholder text found: "${w.trim()}"`);
  if (/<button[^>]*>\s*<\/button>/.test(html)) warn.push(`${route}: empty button`);
  if (!/data-lead-form/.test(html) && !/404|thank-you|terms|privacy|accessibility/.test(route)) warn.push(`${route}: no lead form`);
}
// sitemap
const sm = join(dist, 'sitemap-0.xml');
if (!existsSync(sm)) fail(sm, 'sitemap-0.xml missing');
else {
  const xml = readFileSync(sm, 'utf8');
  for (const r of routes) {
    if (/404|thank-you/.test(r)) { if (xml.includes(`ha-campus.co.il${r}<`)) fail(sm, `sitemap lists ${r}`); continue; }
    if (!xml.includes(`ha-campus.co.il${r}`)) fail(sm, `sitemap lacks ${r}`);
  }
  if (!xml.includes('hreflang="ar')) fail(sm, 'sitemap has no hreflang alternates');
}
for (const f of ['robots.txt', 'CNAME', 'favicon.svg', 'site.webmanifest', 'og.jpg', '404.html', 'bagrut/index.html']) if (!existsSync(join(dist, f))) fail(join(dist, f), 'missing');
warn.forEach((w) => console.warn('! ' + w));
console.log(`${pages.length} pages checked, ${fails} failures, ${warn.length} warnings`);
process.exit(fails ? 1 : 0);
