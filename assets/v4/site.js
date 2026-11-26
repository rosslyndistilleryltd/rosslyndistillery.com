/* Rosslyn v4 — shared motion layer for inner pages. Runs alongside /app.js (which keeps maps, rails,
   dialogs, details and forms). CSP-safe: external file, CSSOM styling only. */
(() => {
document.documentElement.classList.add('js');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const V = '/assets/motion-v3';
const crestHTML = (cls, small = false) => `<div class="crestx ${cls}"><img src="${V}/${small ? 'crest-sm' : 'crest-static'}.webp?v=4.2" alt="Rosslyn Distillery &amp; Estate crest" width="${small ? 160 : 640}" height="${small ? 143 : 571}"><img class="crestx__wheel" src="${V}/wheel.webp?v=4.2" alt="" width="192" height="192"></div>`;

/* ---------- curtain between pages ---------- */
const curtain = document.createElement('div'); curtain.id = 'v4-curtain'; curtain.setAttribute('aria-hidden', 'true');
curtain.innerHTML = crestHTML('', true);
document.body.appendChild(curtain);
let arrived = false; try { arrived = sessionStorage.getItem('v4-curtain') === '1'; sessionStorage.removeItem('v4-curtain'); } catch (_) {}
if (arrived && !RM) {
  curtain.style.transition = 'none'; curtain.classList.add('cover');
  requestAnimationFrame(() => requestAnimationFrame(() => { curtain.style.transition = ''; curtain.classList.add('lift'); setTimeout(() => curtain.classList.remove('cover', 'lift'), 900); }));
}
addEventListener('pageshow', e => { if (e.persisted) curtain.classList.remove('cover', 'lift'); });
document.addEventListener('click', e => {
  if (RM || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest('a[href]'); if (!a || a.target === '_blank' || a.hasAttribute('download') || a.hasAttribute('data-open')) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || url.protocol.indexOf('http') !== 0) return;
  if ((url.pathname === location.pathname && url.search === location.search) || (url.pathname === '/' && url.hash === '#enquiry')) return; // same-page anchor
  e.preventDefault();
  try { sessionStorage.setItem('v4-curtain', '1'); } catch (_) {}
  curtain.classList.remove('lift'); curtain.classList.add('cover');
  setTimeout(() => { location.href = url.href; }, 620);
});

/* ---------- inertial scroll ---------- */
let lenis = null;
if (!RM && window.Lenis) lenis = new Lenis({ duration: 1.2, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true, syncTouch: false, wheelMultiplier: .9 });
$$('.essence-rail,.table-scroll,dialog').forEach(el => el.setAttribute('data-lenis-prevent', ''));
$$('.table-scroll').forEach(el => { if (!el.hasAttribute('tabindex')) { el.tabIndex = 0; el.setAttribute('role', 'region'); el.setAttribute('aria-label', (el.querySelector('caption')?.textContent || 'Data table').trim()); } });
document.addEventListener('toggle', () => lenis && lenis.resize && lenis.resize(), true);

/* ---------- header: hide on scroll down, return on scroll up ---------- */
const header = $('body>header');
let lastY = scrollY;

/* ---------- footer crest with turning wheel ---------- */
const fc = $('footer .footer-crest');
if (fc) { const w = document.createElement('div'); w.innerHTML = crestHTML('v4-footer-crest'); fc.replaceWith(w.firstChild); }
const wheels = $$('footer .crestx__wheel'); let wCur = scrollY;

/* ---------- line-mask headings ---------- */
const main = $('main');
$$('h1, h2', main).forEach(h => {
  if ([...h.children].some(c => c.tagName !== 'BR')) return;
  const parts = h.innerHTML.split(/<br\s*\/?>|\n/i).map(s => s.trim()).filter(Boolean);
  h.innerHTML = parts.map(p => `<span class="v4-ln"><span>${p}</span></span>`).join('');
  h.classList.add('v4-lines');
});

/* ---------- staggered reveals ---------- */
const textSel = '.eyebrow, .chapter-epigraph, h3, h4, p, .text-link, dl, .table-scroll, .lead, li, .product-card, .merch-item, .collection-actions, .range-navigation';
const targets = $$(textSel, main).filter(el => !el.closest('header, dialog, form, svg, .v4-rv, figcaption, .geographic-map, .radius-map, nav.expression-pagination a span') && !el.matches('.v4-lines') && !el.parentElement.closest('.product-card'));
targets.forEach(el => el.classList.add('v4-rv'));
const heads = $$('.v4-lines', main);
if (RM || !('IntersectionObserver' in window)) { targets.concat(heads).forEach(el => el.classList.add('is-visible')); }
else {
  const io = new IntersectionObserver(es => {
    let n = 0;
    es.forEach(e => { if (!e.isIntersecting) return; const el = e.target; el.style.transitionDelay = Math.min(n++ * 70, 350) + 'ms'; el.classList.add('is-visible'); io.unobserve(el); setTimeout(() => { el.style.transitionDelay = ''; }, 1400); });
  }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  targets.concat(heads).forEach(el => io.observe(el));
}

/* ---------- slow push-in on hero media ---------- */
const push = $$('.product-figure img, .vision-hero-plate img');

/* ---------- one frame loop ---------- */
function frame(t) {
  if (lenis) lenis.raf(t);
  const y = scrollY;
  if (header && !RM) {
    const menuOpen = document.body.classList.contains('menu-open');
    if (!menuOpen) header.classList.toggle('v4-hide', y > lastY + 2 && y > 220);
    if (y < lastY - 2 || y < 220) header.classList.remove('v4-hide');
  }
  lastY = y;
  if (!RM) {
    wCur += (y - wCur) * .08; const ang = (wCur * .09) % 360; for (const w of wheels) w.style.transform = `rotate(${ang.toFixed(2)}deg)`;
    const vh = innerHeight;
    for (const im of push) { const r = im.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) continue;
      const p = clamp((vh - r.top) / (vh + r.height)); const zoom = im.closest('.portrait-product') ? .018 : .06; im.style.transform = `scale(${(1 + zoom * (1 - p)).toFixed(4)})`; }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
