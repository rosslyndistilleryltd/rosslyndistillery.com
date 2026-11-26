/* Rosslyn Distillery & Estate — homepage motion system v4
   One shared rAF loop drives: hero film, drift collage, unveil, parallax, crest wheels, timeline.
   CSP-safe: no inline styles in markup, no eval; all styling via CSSOM. */
(() => {
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
let VH = innerHeight, VW = innerWidth; const vh = () => VH;
addEventListener('resize', () => { if (innerWidth !== VW || Math.abs(innerHeight - VH) > 140) { VW = innerWidth; VH = innerHeight; } });
const arrivedWithHash = !!location.hash && location.hash.length > 1;
/* ---------- page curtain (shared with inner pages) ---------- */
const curtain = document.createElement('div'); curtain.id = 'v4-curtain'; curtain.setAttribute('aria-hidden', 'true');
function showCurtain() {
  if (!curtain.firstChild) curtain.innerHTML = '<div class="crestx"><img src="/assets/motion-v3/crest-opening.webp?v=4.9" alt="" width="224" height="200"><img class="crestx__wheel" src="/assets/motion-v3/wheel-opening.webp?v=4.9" alt="" width="100" height="100"></div>';
  curtain.classList.add('cover');
}
document.body.appendChild(curtain);
let arrivedInternal = false; try { arrivedInternal = sessionStorage.getItem('v4-curtain') === '1'; sessionStorage.removeItem('v4-curtain'); } catch (_) {}
if (arrivedInternal && !RM) { curtain.style.transition = 'none'; showCurtain();
  requestAnimationFrame(() => requestAnimationFrame(() => { curtain.style.transition = ''; curtain.classList.add('lift'); setTimeout(() => curtain.classList.remove('cover', 'lift'), 900); })); }
addEventListener('pageshow', e => { if (e.persisted) curtain.classList.remove('cover', 'lift'); });
document.addEventListener('click', e => {
  if (RM || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest('a[href]'); if (!a || a.target === '_blank' || a.hasAttribute('download') || a.hasAttribute('data-open')) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || !url.protocol.startsWith('http') || (url.pathname === location.pathname && url.search === location.search) || (url.pathname === '/' && url.hash === '#enquiry')) return;
  e.preventDefault(); try { sessionStorage.setItem('v4-curtain', '1'); } catch (_) {}
  curtain.classList.remove('lift'); showCurtain(); setTimeout(() => { location.href = url.href; }, 620);
});

/* ---------- Inertial scroll ---------- */
let lenis = null;
if (!RM && window.Lenis) {
  lenis = new Lenis({ duration: 1.25, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true, syncTouch: false, wheelMultiplier: .9, touchMultiplier: 1.4 });
}
const DAMP = lenis ? .22 : .12;
const goTo = (el, instant) => {
  if (!el) return;
  const offset = el.id === 'home' ? 0 : Math.max(84, parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
  const position = () => Math.max(0, el.getBoundingClientRect().top + scrollY - offset);
  if (instant) {
    const jump = () => {
      const y = position();
      lenis?.resize();
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
      window.scrollTo(0, y);
    };
    jump(); setTimeout(jump, 350); setTimeout(jump, 1200); return;
  }
  if (lenis) lenis.scrollTo(position(), { duration: 1.8 });
  else window.scrollTo({ top: position(), behavior: RM ? 'auto' : 'smooth' });
};
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !a || a.hasAttribute('data-open') || a.hasAttribute('data-whisky-partnership') || a.hasAttribute('data-focus-form')) return;
  const href = a.getAttribute('href');
  const m = href.match(/^\/?#([\w-]+)$/); if (!m) return;
  const el = document.getElementById(m[1]); if (!el) return;
  e.preventDefault(); closeMenu();
  if (el.id === 'enquiry') {
    goTo(el, true);
    if (e.detail === 0) el.focus({ preventScroll: true });
  } else goTo(el); history.replaceState(null, '', '#' + m[1]);
});

/* ---------- Mobile menu ---------- */
const menu = $('#menu'), burgers = $$('.burger'), menuButton = $('#siteHeader .burger');
const menuBackground = $$('main, footer, .skip');
let menuOpener;

function setMenu(open) {
  menu.classList.toggle('open', open); menu.setAttribute('aria-hidden', String(!open));
  document.body.classList.toggle('menu-open', open);
  burgers.forEach(b => { b.setAttribute('aria-expanded', String(open)); b.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation'); });
  menu.inert = !open;
  menuBackground.forEach(element => { element.inert = open; });
  if (lenis) open ? lenis.stop() : lenis.start();
  if (open) menuButton.focus();
}
function closeMenu(restoreFocus = false) {
  if (!menu.classList.contains('open')) return;
  setMenu(false);
  if (restoreFocus) menuOpener?.focus({ preventScroll: true });
}
burgers.forEach(button => button.addEventListener('click', () => {
  if (menu.classList.contains('open')) closeMenu(true);
  else { menuOpener = button; setMenu(true); }
}));
addEventListener('keydown', e => {
  if (!menu.classList.contains('open')) return;
  if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); return; }
  if (e.key !== 'Tab') return;
  const stops = $$('#siteHeader .brand, #siteHeader .hdr-right a, #siteHeader .burger, #menu a');
  const end = e.shiftKey ? stops[0] : stops.at(-1);
  if (document.activeElement === end || !stops.includes(document.activeElement)) {
    e.preventDefault();
    (e.shiftKey ? stops.at(-1) : stops[0])?.focus();
  }
});
addEventListener('resize', () => { if (innerWidth > 1180) closeMenu(); });

/* ---------- 1 · Opening card ---------- */
const intro = $('#intro');
const introSeenKey = 'rosslyn-intro-seen-v2';
let introSeen = false;
try { introSeen = sessionStorage.getItem(introSeenKey) === '1'; } catch {}
if (!RM && !arrivedWithHash && !arrivedInternal && !introSeen) {
  const closeIntro = () => {
    if (intro.classList.contains('done')) return;
    if (intro.contains(document.activeElement)) $('#main').focus({preventScroll:true});
    intro.inert = true;
    intro.classList.add('done');
    setTimeout(() => { intro.hidden = true; }, 300);
  };
  intro.hidden = false;
  $('#introSkip').addEventListener('click', closeIntro);
  intro.addEventListener('keydown', e => { if (e.key === 'Escape') closeIntro(); });
  setTimeout(closeIntro, 1500);
  try { sessionStorage.setItem(introSeenKey, '1'); } catch {}
}

/* ---------- 2 · Hero film ---------- */
const track = $('#home');
const scenes = $$('.scene'), layers = scenes.map(s => s.querySelector('.scene__layer')), texts = $$('.stext');
const cNum = $('#cNum'), cName = $('#cName'), cBar = $('#cBar'), cTicks = $$('.counter__ticks b');
const NAMES = ['The Letter', 'The Distillery', 'The Arrival', 'The Villas', 'Wellbeing']; let lastActive = 0;
const cue = $('#cue'), N = scenes.length;
const sceneImages = scenes.map(scene => scene.querySelector('img'));
let loadedThrough = 0;
function loadScenesThrough(index) {
  while (loadedThrough < Math.min(index, N - 1)) {
    const img = sceneImages[++loadedThrough];
    const source = img.previousElementSibling;
    if (source?.dataset.srcset) source.srcset = source.dataset.srcset;
    img.srcset = img.dataset.srcset;
    img.src = img.dataset.src;
  }
}
const TAIL_VH = 60, TRANSITIONS = [0, 1, 0, 1];
const U = CSS.supports('height', '1svh') ? 'svh' : 'vh';
function sizeFilm() {
  const sceneHeight = innerWidth < 700 ? 120 : 165;
  track.style.height = RM ? `100${U}` : `calc(100${U} + ${(N - 1) * sceneHeight + TAIL_VH}${U})`;
}
sizeFilm();
matchMedia('(max-width: 699px)').addEventListener('change', sizeFilm);
const units = [];
$$('[data-hand] p').forEach(p => {
  const parts = p.textContent.split(/(\s+)/); p.textContent = '';
  parts.forEach(w => { if (/^\s+$/.test(w)) p.appendChild(document.createTextNode(w)); else if (w) { const s = document.createElement('span'); s.className = 'hw'; s.textContent = w; p.appendChild(s); units.push(s); } });
});
const AUTO = 2, phoneMQ = matchMedia('(max-width:700px), (max-height:500px) and (orientation:landscape)');
const wipe = m => { const v = (m * 200).toFixed(2); return `polygon(0 0, ${v}% 0, 0 ${v}%)`; };
let heroCur = 0;
const heroTarget = () => { const r = track.getBoundingClientRect(), room = r.height - vh(); return room > 0 ? clamp(-r.top / room) : 0; };
function heroRender(p) {
  const t = p * (N - 1) * 1.04, A = Math.min(N - 1, Math.floor(t)), local = t - A;
  loadScenesThrough(A + Number(local > .14));
  const mix = A >= N - 1 ? 0 : smooth(.58, 1, local);
  scenes.forEach((s, i) => {
    let o = 0, clip = 'none';
    if (i <= A) o = 1; else if (i === A + 1) { if (TRANSITIONS[A] === 1) { o = mix > 0 ? 1 : 0; clip = wipe(mix); } else o = mix; }
    if (i && !sceneImages[i].naturalWidth) o = 0;
    s.style.opacity = o; s.style.clipPath = clip; s.style.zIndex = i;
    if (o > 0) { const sp = clamp((t - i + 1) / 2); layers[i].style.transform = `scale(${(1.16 - .13 * sp).toFixed(4)}) translate3d(0,${((sp - .5) * -2.4).toFixed(3)}%,0)`; }
  });
  texts.forEach((el, i) => {
    const o = i === A ? 1 - smooth(0, .55, mix) : i === A + 1 ? smooth(.45, 1, mix) : 0, side = +el.dataset.side || 0;
    el.style.opacity = o; el.style.visibility = o < .01 ? 'hidden' : 'visible';
    el.style.transform = side ? `translateX(${side * (1 - o) * 56}px)` : `translateY(calc(${phoneMQ.matches ? '0%' : '-46%'} + ${(1 - o) * -30 - local * (A === 0 ? 24 : 0)}px))`;
  });
  const rev = clamp(t / .42), n = units.length;
  units.forEach((u, k) => { if (k < AUTO) { u.style.opacity = 1; return; } const a = (k - AUTO) / (n - AUTO), b = (k - AUTO + 1) / (n - AUTO); u.style.opacity = clamp((rev - a) / (b - a)); });
  const active = mix > .5 ? A + 1 : A;
  if (active !== lastActive) { lastActive = active; cName.classList.add('swap'); setTimeout(() => { cName.textContent = NAMES[active]; cNum.textContent = String(active + 1).padStart(2, '0'); cName.classList.remove('swap'); }, 230); }
  cBar.style.transform = `scaleX(${clamp(p).toFixed(4)})`;
  cTicks.forEach((b, i) => b.classList.toggle('on', i <= active));
  cue.style.opacity = clamp(1 - p * 12);
}
if (RM) { units.forEach(u => u.style.opacity = 1); scenes.forEach((s, i) => s.style.opacity = i ? 0 : 1); texts.forEach((t, i) => t.style.opacity = i ? 0 : 1); }

/* ---------- Line-mask headings ---------- */
$$('h2.rv').forEach(h => {
  const parts = h.innerHTML.split(/<br\s*\/?>/i);
  h.innerHTML = parts.map(p => `<span class="ln"><span>${p.trim()}</span></span>`).join('');
  h.classList.add('lines');
});

/* ---------- 5 · Repeating reveal ---------- */
const rv = $$('.rv'), imgs = $$('.rv-img');
if (RM || !('IntersectionObserver' in window)) rv.concat(imgs).forEach(e => e.classList.add('is-visible'));
else {
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-visible', e.isIntersecting)), { threshold: .15, rootMargin: '0px 0px -8% 0px' });
  rv.forEach(e => io.observe(e));
  const io2 = new IntersectionObserver(es => es.forEach(e => { const el = e.target;
    if (e.isIntersecting) { el.classList.add('is-visible'); el.classList.remove('exit'); }
    else if (e.boundingClientRect.top < 0) { el.classList.remove('is-visible'); el.classList.add('exit'); }
    else el.classList.remove('is-visible', 'exit');
  }), { threshold: .12 });
  imgs.forEach(e => io2.observe(e));
}

/* ---------- 6 · Annotated crest ---------- */
const fig = $('#figCrest');
if (RM || !('IntersectionObserver' in window)) fig.classList.add('is-visible');
else {
  const revealCrest = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    fig.classList.add('is-visible');
    revealCrest.disconnect();
  }, { threshold: .15 });
  revealCrest.observe(fig);
}

/* ---------- Accordions: smooth height ---------- */
$$('details.acc').forEach(d => {
  const sum = d.querySelector('summary'), body = d.querySelector('.acc__body');
  sum.addEventListener('click', e => {
    if (RM) return; e.preventDefault();
    if (d.dataset.busy) return; d.dataset.busy = '1';
    const opening = !d.open; if (opening) d.open = true;
    const full = body.scrollHeight;
    const anim = body.animate([{ height: (opening ? 0 : full) + 'px', opacity: opening ? 0 : 1 }, { height: (opening ? full : 0) + 'px', opacity: opening ? 1 : 0 }], { duration: 560, easing: 'cubic-bezier(.22,1,.36,1)' });
    anim.onfinish = () => { if (!opening) d.open = false; delete d.dataset.busy; lenis && lenis.resize && lenis.resize(); };
  });
});

/* ---------- Five essences rail ---------- */
const rail = $('.essence-rail'), railBar = $('#railBar'), railBtns = $$('[data-rail]');
if (rail) {
  const step = () => (rail.querySelector('.essence-card')?.getBoundingClientRect().width || 300) + 22;
  railBtns.forEach(b => b.addEventListener('click', () => rail.scrollBy({ left: +b.dataset.rail * step(), behavior: RM ? 'auto' : 'smooth' })));
  rail.addEventListener('keydown', e => { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; e.preventDefault(); rail.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * step(), behavior: RM ? 'auto' : 'smooth' }); });
  const sync = () => { const max = rail.scrollWidth - rail.clientWidth, ratio = rail.clientWidth / rail.scrollWidth;
    railBar.style.width = (ratio * 100).toFixed(1) + '%'; railBar.style.transform = `translateX(${max > 0 ? (rail.scrollLeft / max) * ((1 / ratio) - 1) * 100 : 0}%)`;
    railBtns[0].disabled = rail.scrollLeft < 4; railBtns[1].disabled = rail.scrollLeft > max - 4; };
  rail.addEventListener('scroll', sync, { passive: true }); addEventListener('resize', sync); sync();
  let down = false, sx = 0, sl = 0, moved = false;
  rail.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft; rail.classList.add('drag'); rail.setPointerCapture(e.pointerId); });
  rail.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; rail.scrollLeft = sl - dx; });
  const up = () => { if (!down) return; down = false; rail.classList.remove('drag'); };
  rail.addEventListener('pointerup', up); rail.addEventListener('pointercancel', up);
  rail.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  rail.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) e.stopPropagation(); }, { passive: true });
  rail.setAttribute('data-lenis-prevent-horizontal', '');
}

/* ---------- Privacy dialog ---------- */
let lastTrigger = null;
const openDialog = id => { const d = document.getElementById(id); if (!d || d.open) return; d.showModal(); document.body.classList.add('modal-open'); lenis && lenis.stop(); };
$$('[data-open]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); lastTrigger = b; openDialog(b.dataset.open); }));
$$('dialog').forEach(d => {
  const close = () => { d.close(); };
  d.querySelector('.close')?.addEventListener('click', close);
  d.addEventListener('click', e => { if (e.target === d) close(); });
  d.addEventListener('close', () => { document.body.classList.remove('modal-open'); lenis && lenis.start(); lastTrigger?.focus(); if (location.hash === '#privacy') history.replaceState(null, '', location.pathname + location.search); });
});

/* ---------- Active menu link ---------- */
const navLinks = $$('[data-section]');
const secIds = ['crest', 'founder', 'vision', 'distillery', 'collection', 'hotel', 'ambition', 'edinburgh', 'enquiries'];
const secs = secIds.map(id => document.getElementById(id)).filter(Boolean);
const markActive = () => { const line = vh() * .35; let cur = '';
  secs.forEach(s => { if (s.getBoundingClientRect().top <= line) cur = s.id; });
  navLinks.forEach(a => { if (a.dataset.section === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); };

/* ---------- Drift ---------- */
const outer = $('.drift'), stage = $('.drift__stage'), cards = $$('.dcard');
let deltas = [], dCur = 0;
const measure = () => { cards.forEach(c => c.style.transform = 'none'); const s = stage.getBoundingClientRect(), cx = s.left + s.width / 2, cy = s.top + s.height / 2;
  deltas = cards.map((c, i) => { const r = c.getBoundingClientRect(); return { x: (r.left + r.width / 2) - cx, y: (r.top + r.height / 2) - cy, rot: (i % 2 ? 1 : -1) * (4 + i) }; }); };
const dTarget = () => { const r = outer.getBoundingClientRect(), room = r.height - vh(), hold = innerWidth <= 640 ? .25 : 0; return clamp((clamp((vh() - r.top) / (vh() + room)) - hold) / (1 - hold)); };
const dRender = p => { const e = easeOut(p), k = 1 - e; cards.forEach((c, i) => { const d = deltas[i]; if (!d) return;
  c.style.transform = `translate3d(${(-d.x * k * .86).toFixed(1)}px,${(-d.y * k * .86).toFixed(1)}px,0) rotate(${(d.rot * k).toFixed(2)}deg) scale(${(.55 + .45 * e).toFixed(4)})`;
  c.style.opacity = (.35 + .65 * clamp(e * 1.6)).toFixed(3); }); };
measure(); let mW = innerWidth; addEventListener('resize', () => { if (innerWidth !== mW) { mW = innerWidth; measure(); } });
if (RM) dRender(1);

/* ---------- Unveil ---------- */
const unv = $('.unveil'), uImg = $('.unveil__img'), uIn = uImg.querySelector('img'), uShade = $('.unveil__shade'), uCopy = $('.unveil__copy'), uPre = $('.unveil__pre');
let uCur = 0;
const uRender = p => { const o = easeInOut(clamp(p / .6)), y = 18 * (1 - o), x = 22 * (1 - o), r = 6 * (1 - o);
  uImg.style.clipPath = `inset(${y}% ${x}% ${y}% ${x}% round ${r}px)`; uIn.style.transform = `scale(${1.25 - .25 * o})`;
  const c = smooth(.55, .85, p); uShade.style.opacity = c; uCopy.style.opacity = c; uCopy.style.transform = `translateY(${(1 - c) * 30}px)`; uPre.style.opacity = 1 - smooth(.3, .55, p); };
if (RM) uRender(1);

/* ---------- Parallax / wheels / timeline ---------- */
const par = $$('.plate img').filter(im => !im.closest('.range-card,.essence-card,.dcard'));
const band = $('[data-band]'), bandBox = band && band.closest('.band');
const sWheels = $$('[data-scrollwheel] .crestx__wheel'); let wCur = scrollY;
const tl = $('#tl'), fill = $('#tlFill'), tItems = $$('.tl__item', tl); let tlCur = 0;
const header = $('#siteHeader');

/* ---------- One shared frame loop ---------- */
let navTick = 0;
function frame(time) {
  if (lenis) lenis.raf(time);
  if (!RM) {
    const ht = heroTarget(); heroCur += (ht - heroCur) * DAMP; if (Math.abs(ht - heroCur) < .0003) heroCur = ht;
    if (track.getBoundingClientRect().bottom > -50) heroRender(heroCur);
    const dr = outer.getBoundingClientRect();
    if (dr.bottom > 0 && dr.top < vh() * 1.2) { const dt = dTarget(); dCur += (dt - dCur) * .16; if (Math.abs(dt - dCur) < .0005) dCur = dt; dRender(dCur); }
    const ur = unv.getBoundingClientRect();
    if (ur.bottom > 0 && ur.top < vh()) { const ut = clamp(-ur.top / (ur.height - vh())); uCur += (ut - uCur) * .18; uRender(uCur); }
    for (const im of par) { const r = im.closest('.plate').getBoundingClientRect(); if (r.bottom < 0 || r.top > vh()) continue;
      const c = (r.top + r.height / 2 - vh() / 2) / vh(); im.style.transform = `translate3d(0,${(c * -7).toFixed(2)}%,0)`; }
    if (bandBox) { const br = bandBox.getBoundingClientRect(); if (br.bottom > 0 && br.top < vh()) band.style.transform = `translate3d(0,${((br.top + br.height / 2 - vh() / 2) / vh() * -12).toFixed(2)}%,0)`; }
    wCur += (scrollY - wCur) * .08; const ang = (wCur * .09) % 360; for (const w of sWheels) w.style.transform = `rotate(${ang.toFixed(2)}deg)`;
  }
  const tp = RM ? 1 : clamp((vh() * .85 - tl.getBoundingClientRect().top) / (vh() * .6));
  tlCur += (tp - tlCur) * .15; fill.style.transform = `scaleX(${tlCur.toFixed(4)})`;
  tItems.forEach((it, i) => it.classList.toggle('lit', tlCur >= i / (tItems.length - 1) - .02));
  header.classList.toggle('on', track.getBoundingClientRect().bottom <= 0);
  if (++navTick % 8 === 0) markActive();
  requestAnimationFrame(frame);
}
if (!RM) heroRender(0);
requestAnimationFrame(frame);

/* ---------- After all deferred scripts (enquiry.js) have run ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const form = $('#enquiry'); if (!form) return;
  const q = new URLSearchParams(location.search);
  const interest = form.elements.interest, expr = $('#enquiry-expression'), merchField = $('#enquiry-merchandise'), merchCtx = $('#merchandise-context');
  const fire = el => el.dispatchEvent(new Event('change', { bubbles: true }));
  // Whisky deep links (/?whisky=RD-01#enquiry). The server pre-selects these too; this is the browser-side fallback.
  const w = q.get('whisky');
  if (w && w !== 'partnership' && expr && !expr.value && [...expr.options].some(o => o.value === w)) { expr.value = w; fire(expr); }
  else if (w === 'partnership' && interest.value !== 'Whisky partnerships') { interest.value = 'Whisky partnerships'; fire(interest); }
  // Merchandise deep links (/?merchandise=RM-04#enquiries)
  const m = q.get('merchandise');
  if (m && merchField && !merchField.value) {
    let names = {}; try { names = JSON.parse(form.dataset.merch || '{}'); } catch (_) {}
    interest.value = 'Merchandise and brand partnerships'; fire(interest);
    if (names[m]) {
      merchField.value = m; merchCtx.hidden = false; merchCtx.textContent = `Enquiry about ${m} — ${names[m]}`;
      const clear = document.createElement('button'); clear.type = 'button'; clear.textContent = 'Remove merchandise selection';
      clear.addEventListener('click', () => { merchField.value = ''; merchCtx.hidden = true; const u = new URL(location.href); u.searchParams.delete('merchandise'); history.replaceState(null, '', u); });
      merchCtx.append(clear);
    }
  }
  $$('[data-focus-form]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); interest.value = 'Confidential project discussion (NDA first)'; fire(interest); history.replaceState(null, '', '#enquiry'); goTo(form, true); if (e.detail === 0) form.focus({ preventScroll: true }); }));
  // Arriving from another page with a #section: land on it once layout has settled.
  if (arrivedWithHash) {
    const id = location.hash.slice(1);
    if (id === 'privacy') { openDialog('privacy'); return; }
    const prefilledSection = id === 'enquiries' && (q.has('whisky') || q.has('expression') || q.has('merchandise'));
    const el = prefilledSection ? form : document.getElementById(id);
    if (el) requestAnimationFrame(() => setTimeout(() => goTo(el, true), 60));
  }
});
})();
