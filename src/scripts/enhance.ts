/**
 * Motion layer, loaded at idle when the visitor has not asked for reduced motion:
 * smooth scrolling (Lenis), scroll-linked reveals and parallax (GSAP + ScrollTrigger), split-word
 * headline entrance, magnetic buttons and card tilt. Everything degrades: without this file the page
 * is already complete and the IntersectionObserver reveal in app.ts has run.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
const fine = matchMedia('(pointer: fine)').matches;

// Smooth scroll (desktop only: native momentum scrolling on touch devices is better)
if (fine) {
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.documentElement.classList.add('lenis');
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href')!; if (id.length < 2) return; const el = document.querySelector(id); if (!el) return;
    e.preventDefault(); lenis.scrollTo(el as HTMLElement, { offset: -80 }); history.pushState(null, '', id);
  }));
}

// Headline split (words) on the hero / page title. Skipped when a page transition already brought the page in.
if (!document.documentElement.dataset.vt) document.querySelectorAll<HTMLElement>('[data-split]').forEach((h) => {
  if (h.dataset.splitDone) return; h.dataset.splitDone = '1';
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((w) => {
        if (!w) return;
        if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
        const s = document.createElement('span'); s.className = 'w'; s.style.display = 'inline-block'; s.textContent = w; frag.appendChild(s);
      });
      node.parentNode!.replaceChild(frag, node);
    } else if (node.nodeType === Node.ELEMENT_NODE) Array.from(node.childNodes).forEach(walk);
  };
  Array.from(h.childNodes).forEach(walk);
  gsap.from(h.querySelectorAll('.w'), { yPercent: 60, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.045, delay: 0.1 });
});

// Staggered reveals inside grids (the IO fallback already added .in to anything on screen)
document.querySelectorAll<HTMLElement>('.grid, .steps, .roadmap').forEach((grid) => {
  const kids = Array.from(grid.querySelectorAll<HTMLElement>(':scope > .reveal:not(.in)'));
  if (!kids.length) return;
  gsap.set(kids, { opacity: 0, y: 28 });
  ScrollTrigger.create({ trigger: grid, start: 'top 82%', once: true, onEnter: () => gsap.to(kids, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08, onComplete: () => kids.forEach((k) => k.classList.add('in')) }) });
});

// Parallax
document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
  const f = Number(el.dataset.parallax || 0.1);
  gsap.to(el, { yPercent: -f * 100, ease: 'none', scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
});
document.querySelectorAll<HTMLElement>('.orb').forEach((el, i) => {
  gsap.to(el, { yPercent: (i % 2 ? -1 : 1) * 25, xPercent: (i % 2 ? 1 : -1) * 10, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1 } });
});

// Header logo shrink is CSS; here: progress-driven hero fade
const hero = document.querySelector<HTMLElement>('.hero .hero-copy');
if (hero) gsap.to(hero, { opacity: 0.35, y: -40, ease: 'none', scrollTrigger: { trigger: '.hero', start: '40% top', end: 'bottom top', scrub: true } });

if (fine) {
  // Magnetic buttons
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((b) => {
    const xTo = gsap.quickTo(b, 'x', { duration: 0.4, ease: 'power3' }), yTo = gsap.quickTo(b, 'y', { duration: 0.4, ease: 'power3' });
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.25); yTo((e.clientY - r.top - r.height / 2) * 0.35); });
    b.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
  // Tilt cards
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((card) => {
    const rx = gsap.quickTo(card, 'rotationX', { duration: 0.5, ease: 'power3' }), ry = gsap.quickTo(card, 'rotationY', { duration: 0.5, ease: 'power3' });
    gsap.set(card, { transformPerspective: 900 });
    card.addEventListener('pointermove', (e) => { const r = card.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5; rx(-py * 7); ry(px * 9); });
    card.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });
}
