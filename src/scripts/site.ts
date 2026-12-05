import Lenis from 'lenis';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Smooth scroll (Nonstop-style feel), skipped for reduced motion ---------- */
let lenis: Lenis | null = null;
if (!reduceMotion) {
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  const raf = (t: number) => { lenis!.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}

/* ---------- Fresh visits always start at the top ----------
   Some browsers (and embedded previews) carry an old scroll position onto a newly opened page, which drops
   a case study straight onto its copy and skips the cover. Back/forward and reload keep the browser's own
   restore, and links to an #anchor still jump to it. */
const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
if (!location.hash && (!nav || nav.type === 'navigate')) {
  // Stop forcing it the moment the visitor scrolls themselves (slow connections finish loading late)
  let touched = false;
  for (const ev of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(ev, () => { touched = true; }, { once: true, passive: true });
  const toTop = () => { if (touched) return; window.scrollTo(0, 0); lenis?.scrollTo(0, { immediate: true, force: true }); };
  toTop();
  window.addEventListener('pageshow', (e) => { if (!e.persisted) toTop(); }, { once: true });
  window.addEventListener('load', toTop, { once: true });   // after late layout shifts (images, fonts)
}

/* ---------- Theme toggle ---------- */
const root = document.documentElement;
// Storage can be blocked (private modes, sandboxed previews); the toggle still works for the visit.
const store = {
  get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } },
};
const toggle = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
const syncToggle = () => {
  if (!toggle) return;
  const on = root.dataset.theme === 'yellow';
  toggle.setAttribute('aria-pressed', String(on));
  toggle.querySelector('[data-theme-label]')!.textContent = on ? 'Yellow' : 'Light';
};
syncToggle();
toggle?.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'yellow' ? 'light' : 'yellow';
  store.set('theme', root.dataset.theme!);
  syncToggle();
});

/* ---------- Scroll reveal ---------- */
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
}, { rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

/* ---------- Expand / collapse panels (process steps, FAQs) ---------- */
document.querySelectorAll<HTMLButtonElement>('[data-expand]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!open));
    const item = btn.closest('[data-expand-item]');
    item?.classList.toggle('is-open', !open);
    // Accordion panels: opening one row closes the others
    if (!open && item?.closest('[data-accordion]')) {
      item.parentElement?.querySelectorAll<HTMLElement>(':scope > [data-expand-item].is-open').forEach((other) => {
        if (other === item) return;
        other.classList.remove('is-open');
        other.querySelector('[data-expand]')?.setAttribute('aria-expanded', 'false');
      });
    }
  });
});

/* ---------- Card carousels: advance when the active bar finishes "loading" ---------- */
document.querySelectorAll<HTMLElement>('[data-carousel]').forEach((el) => {
  const slides = [...el.querySelectorAll<HTMLElement>('[data-slide]')];
  const bars = [...el.querySelectorAll<HTMLElement>('.bar')];
  if (slides.length < 2 || bars.length !== slides.length || reduceMotion) return;
  let i = 0;
  const show = (n: number) => {
    if (n === 0) bars.forEach((b) => b.classList.remove('is-done'));  // new loop: empty all bars
    slides.forEach((s, k) => s.classList.toggle('is-active', k === n));
    bars.forEach((b, k) => { b.classList.toggle('is-active', k === n); if (k < n) b.classList.add('is-done'); });
    i = n;
  };
  bars.forEach((b) => b.addEventListener('animationend', () => show((i + 1) % slides.length)));
  // Only run while the card is on screen and the tab is visible
  let onScreen = false;
  const sync = () => el.classList.toggle('is-paused', !onScreen || document.hidden);
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); }, { threshold: 0.25 }).observe(el);
  document.addEventListener('visibilitychange', sync);
  show(0);
});

/* ---------- Animated slide stacks: open when 40% visible, close again once fully out of view so it can replay ---------- */
document.querySelectorAll<HTMLElement>('[data-stack]').forEach((el) => {
  new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.intersectionRatio >= 0.4) el.classList.add('is-open');
      else if (!e.isIntersecting) el.classList.remove('is-open');
    }
  }, { threshold: [0, 0.4] }).observe(el);
});

/* ---------- Capabilities: image card that trails the mouse over the panel ----------
   Hovering a row shows its image: the card grows in, and each new image expands over the last. The card eases toward
   the pointer (transform only) and the loop sleeps once it settles. Keyboard focus parks it beside the row.
   Touch devices never see the card (CSS hides it); their image is inside the opened row. */
document.querySelectorAll<HTMLElement>('[data-cap-reveal]').forEach((el) => {
  const rows = [...el.querySelectorAll<HTMLElement>('.cap')];
  const imgs = [...el.querySelectorAll<HTMLElement>('.rv-img')];
  const card = el.querySelector<HTMLElement>('.rv-card');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  if (!card || imgs.length !== rows.length) return;

  // Show image i. If the card is just growing in, the image is already full size inside it; otherwise the new
  // image goes on top and expands from the centre, and the ones underneath close (unseen) once it has finished.
  let z = 1, cur = -1;
  const snap = (m: HTMLElement, on: boolean) => { m.classList.add('no-anim'); m.classList.toggle('is-on', on); void m.offsetWidth; m.classList.remove('no-anim'); };
  const set = (i: number) => {
    const wasActive = el.classList.contains('is-active');
    el.classList.add('is-active');
    if (i === cur) return;
    cur = i;
    const img = imgs[i];
    img.style.zIndex = String(++z);
    if (!wasActive) { imgs.forEach((m) => snap(m, m === img)); return; }
    img.classList.add('is-on');
    img.addEventListener('transitionend', () => {
      if (cur === i) imgs.forEach((m) => { if (m !== img) snap(m, false); });
    }, { once: true });
  };
  let tx = 0, ty = 0, cx = 0, cy = 0, running = false, shown = false;
  const clear = () => { el.classList.remove('is-active'); shown = false; cur = -1; };
  const place = () => { card.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`; };
  const tick = () => {
    const k = reduceMotion ? 1 : 0.16;
    cx += (tx - cx) * k; cy += (ty - cy) * k; place();
    if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.3) requestAnimationFrame(tick); else running = false;
  };
  // x/y are the card's centre, in panel coordinates; kept inside the panel horizontally
  const aim = (x: number, y: number) => {
    const w = card.offsetWidth, width = el.clientWidth;
    tx = Math.min(Math.max(x, w / 2), width - w / 2); ty = y;
    if (!shown) { cx = tx; cy = ty; place(); shown = true; }   // appear at the pointer, don't fly in from the corner
    if (!running) { running = true; requestAnimationFrame(tick); }
  };

  rows.forEach((r, i) => {
    r.addEventListener('mouseenter', () => { if (fine.matches) set(i); });
    r.querySelector('button')?.addEventListener('focus', () => {
      if (!fine.matches) return;
      set(i);
      const box = el.getBoundingClientRect(), rb = r.getBoundingClientRect();
      aim(el.clientWidth - card.offsetWidth * 0.75, rb.top - box.top + rb.height / 2);
    });
  });
  // Card sits just right of the pointer so the name under it stays readable
  el.addEventListener('pointermove', (e) => {
    if (!fine.matches || e.pointerType !== 'mouse' || !el.classList.contains('is-active')) return;
    const box = el.getBoundingClientRect();
    aim(e.clientX - box.left + card.offsetWidth / 2 + 32, e.clientY - box.top);
  });
  el.addEventListener('mouseleave', () => { if (!el.contains(document.activeElement)) clear(); });
  el.addEventListener('focusout', (e) => { if (!el.contains(e.relatedTarget as Node)) clear(); });
});

/* ---------- Synced frame sequences (case studies) ----------
   One clock drives every side of the block, so both animations cut on the same tick. Starts once every
   frame has loaded (no blank frames), runs only while on screen and the tab is visible, has a Pause
   button (auto-moving content), and stays on the first frame for reduced motion. */
document.querySelectorAll<HTMLElement>('[data-seq]').forEach((el) => {
  if (reduceMotion) return;
  // Sides with a single frame are stills and are left alone
  const sides = [...el.querySelectorAll<HTMLElement>('.seq-frames')].map((s) => [...s.querySelectorAll<HTMLImageElement>('.seq-frame')]).filter((s) => s.length > 1);
  const n = sides[0]?.length ?? 0;
  if (n < 2 || sides.some((s) => s.length !== n)) return;
  const interval = Number(el.dataset.seq) || 1000;
  const toggle = el.querySelector<HTMLButtonElement>('[data-seq-toggle]');
  let i = 0, timer = 0, ready = false, onScreen = false, paused = false;
  const show = (k: number) => sides.forEach((s) => s.forEach((img, j) => img.classList.toggle('is-on', j === k)));
  const sync = () => {
    const run = ready && onScreen && !paused && !document.hidden;
    if (run && !timer) timer = window.setInterval(() => { i = (i + 1) % n; show(i); }, interval);
    if (!run && timer) { clearInterval(timer); timer = 0; }
  };
  // Load every frame when the block gets close, then start
  new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    if (onScreen && !ready) {
      sides.flat().forEach((img) => { img.loading = 'eager'; });
      Promise.all(sides.flat().map((img) => img.decode().catch(() => {}))).then(() => { ready = true; sync(); });
    }
    sync();
  }, { rootMargin: '200px 0px' }).observe(el);
  document.addEventListener('visibilitychange', sync);
  if (toggle) {
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      paused = !paused;
      toggle.setAttribute('aria-pressed', String(paused));
      toggle.textContent = paused ? 'Play' : 'Pause';
      sync();
    });
  }
});

/* ---------- Roll once: hovered titles roll up and stay up ----------
   On leave, once the roll has finished, the title snaps back to its start with transitions off. Both copies
   of the title are identical, so the snap can't be seen, and the next hover rolls up again. Leaving mid-roll
   lets the roll finish first. Keyboard focus behaves like hover. */
document.querySelectorAll<HTMLElement>('[data-roll-once]').forEach((el) => {
  const roll = el.querySelector<HTMLElement>('.roll');
  const b = roll?.querySelector<HTMLElement>('.roll-b');
  if (!roll || !b) return;
  let state: 'idle' | 'rolling' | 'rolled' = 'idle';
  let inside = false;
  const reset = () => {
    roll.classList.add('no-anim');
    el.classList.remove('is-rolled');
    void roll.offsetWidth;            // apply the snap before transitions come back
    roll.classList.remove('no-anim');
    state = 'idle';
  };
  const enter = () => { inside = true; if (state === 'idle') { state = 'rolling'; el.classList.add('is-rolled'); } };
  const leave = () => { inside = false; if (state === 'rolled') reset(); };
  b.addEventListener('transitionend', (e) => {
    if (e.propertyName !== 'transform' || state !== 'rolling') return;
    state = 'rolled';
    if (!inside) reset();
  });
  el.addEventListener('mouseenter', enter);
  el.addEventListener('mouseleave', leave);
  el.addEventListener('focus', () => { if (el.matches(':focus-visible')) enter(); });
  el.addEventListener('blur', leave);
});

/* ---------- Films (case studies) ----------
   Muted, looping, plays while on screen and pauses when it scrolls away or the tab is hidden. The visitor's
   Pause sticks until they press Play. Sound is off until asked for. Reduced motion: never autoplays. */
document.querySelectorAll<HTMLElement>('[data-film]').forEach((el) => {
  const v = el.querySelector('video')!;
  const play = el.querySelector<HTMLButtonElement>('[data-film-play]')!;
  const sound = el.querySelector<HTMLButtonElement>('[data-film-sound]')!;
  let userPaused = reduceMotion, onScreen = false;
  const label = () => { const on = !v.paused; play.textContent = on ? 'Pause' : 'Play'; play.setAttribute('aria-pressed', String(on)); };
  const sync = () => {
    if (onScreen && !userPaused && !document.hidden) { v.preload = 'auto'; v.play().catch(() => {}); }
    else v.pause();
  };
  v.addEventListener('play', label); v.addEventListener('pause', label);
  play.addEventListener('click', () => { userPaused = !v.paused; if (!userPaused) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause(); });
  sound.addEventListener('click', () => {
    v.muted = !v.muted;
    sound.textContent = v.muted ? 'Sound on' : 'Sound off';
    sound.setAttribute('aria-pressed', String(!v.muted));
    if (!v.muted && v.paused) { userPaused = false; v.play().catch(() => {}); }
  });
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); }, { threshold: 0.35 }).observe(v);
  document.addEventListener('visibilitychange', sync);
  label();
});

/* ---------- Wireframe 2: campaign reels ----------
   Blossom (drag + momentum + snap) loads only for a mouse; touch keeps the phone's own swipe and scroll-snap.
   A thin progress line follows the scroll, and Previous / Next step one slide at a time. */
const reels = [...document.querySelectorAll<HTMLElement>('[data-reel]')];
if (reels.length) {
  const fineReel = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const blossomReady = fineReel ? import('@blossom-carousel/core').then((m) => m.Blossom) : Promise.resolve(null);
  reels.forEach((wrap) => {
    const list = wrap.querySelector<HTMLElement>('[blossom-carousel]')!;
    const fill = wrap.querySelector<HTMLElement>('.progress-fill');
    const prev = wrap.querySelector<HTMLButtonElement>('[data-reel-prev]');
    const next = wrap.querySelector<HTMLButtonElement>('[data-reel-next]');
    let api: { prev: (o?: object) => void; next: (o?: object) => void } | null = null;
    const update = () => {
      const max = list.scrollWidth - list.clientWidth;
      const p = max > 0 ? list.scrollLeft / max : 1;
      fill?.style.setProperty('--p', String(Math.min(1, Math.max(0, p))));
      if (prev) prev.disabled = list.scrollLeft <= 2;
      if (next) next.disabled = list.scrollLeft >= max - 2;
    };
    // Fallback stepping without Blossom: scroll to the next / previous slide edge
    const step = (dir: 1 | -1) => {
      const slides = [...list.children] as HTMLElement[];
      const pad = parseFloat(getComputedStyle(list).scrollPaddingInlineStart) || 0;
      const x = list.scrollLeft + pad;
      const target = dir > 0 ? slides.find((s) => s.offsetLeft > x + 4) : [...slides].reverse().find((s) => s.offsetLeft < x - 4);
      list.scrollTo({ left: target ? target.offsetLeft - pad : dir > 0 ? list.scrollWidth : 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    };
    prev?.addEventListener('click', () => (api ? api.prev() : step(-1)));
    next?.addEventListener('click', () => (api ? api.next() : step(1)));
    list.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    blossomReady.then((Blossom) => {
      if (!Blossom) return;
      const b = Blossom(list);
      b.init();
      api = b;
      update();
    }).catch(() => {});
  });
}

/* ---------- Homepage card videos ----------
   Silent loops that play only while their card is on screen (and the tab is visible). They load nothing until
   first needed. Reduced motion: never play; the still image stays. */
const cardVideos = [...document.querySelectorAll<HTMLVideoElement>('[data-card-video]')];
if (cardVideos.length && !reduceMotion) {
  const visible = new Set<HTMLVideoElement>();
  const sync = (v: HTMLVideoElement) => {
    if (visible.has(v) && !document.hidden) { v.preload = 'auto'; v.play().catch(() => {}); }
    else v.pause();
  };
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) { const v = e.target as HTMLVideoElement; e.isIntersecting ? visible.add(v) : visible.delete(v); sync(v); }
  }, { threshold: 0.2 });
  cardVideos.forEach((v) => {
    v.addEventListener('playing', () => v.classList.add('is-playing'), { once: true });
    io.observe(v);
  });
  document.addEventListener('visibilitychange', () => cardVideos.forEach(sync));
}

/* ---------- Wireframe 3: the wordmark's eye ----------
   The pupil eases toward the pointer inside the iris (the loop sleeps once it settles). Hovering or focusing a
   project aims it at that card and the lids close a little into a squint (CSS). It blinks every 2.5–7s on its
   own, now and then twice. Positions are in the logo's own SVG units. Reduced motion: still, no blinks. */
const pf = document.querySelector<HTMLElement>('[data-pf]');
const logo = document.querySelector<SVGSVGElement>('[data-logo-eye]');
const pupil = logo?.querySelector<SVGGElement>('[data-eye-pupil]');
const glint = logo?.querySelector<SVGCircleElement>('[data-eye-glint]');
if (logo && pupil && !reduceMotion) {
  // Centre of the iris and how far the pupil can travel, in the logo's own units (set on the SVG)
  const d = logo.dataset;
  const EYE = { x: Number(d.eyeX ?? 1505), y: Number(d.eyeY ?? 842) };
  const MAX_X = Number(d.eyeMaxX ?? 18), MAX_Y = Number(d.eyeMaxY ?? 11);
  let tx = 0, ty = 0, cx = 0, cy = 0, running = false, locked: HTMLElement | null = null;
  const toScreen = () => {
    const r = logo.getBoundingClientRect(), vb = logo.viewBox.baseVal, k = r.width / vb.width;
    return { x: r.left + (EYE.x - vb.x) * k, y: r.top + (EYE.y - vb.y) * k };
  };
  const aimAt = (x: number, y: number) => {
    const c = toScreen(), dx = x - c.x, dy = y - c.y, dist = Math.hypot(dx, dy) || 1;
    const reach = Math.min(1, dist / 360);
    tx = (dx / dist) * MAX_X * reach; ty = (dy / dist) * MAX_Y * reach * 1.4;
    tx = Math.max(-MAX_X, Math.min(MAX_X, tx)); ty = Math.max(-MAX_Y, Math.min(MAX_Y, ty));
    if (!running) { running = true; requestAnimationFrame(tick); }
  };
  const tick = () => {
    cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
    pupil.setAttribute('transform', `translate(${cx.toFixed(2)} ${cy.toFixed(2)})`);
    // The highlight is a reflection of a fixed light, so it travels the same way but only about a third as far
    glint?.setAttribute('transform', `translate(${(cx * 0.35).toFixed(2)} ${(cy * 0.3).toFixed(2)})`);
    if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.05) requestAnimationFrame(tick); else running = false;
  };
  const aimAtCard = (c: HTMLElement) => { const r = c.getBoundingClientRect(); aimAt(r.left + r.width / 2, r.top + r.height / 2); };
  function follow() { if (locked) { aimAtCard(locked); requestAnimationFrame(follow); } }
  window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !locked) aimAt(e.clientX, e.clientY); }, { passive: true });
  pf?.querySelectorAll<HTMLElement>('[data-pf-card]').forEach((c) => {
    const lock = () => { const was = locked; locked = c; pf.classList.add('is-looking'); aimAtCard(c); if (!was) requestAnimationFrame(follow); };
    const unlock = () => { if (locked === c) { locked = null; pf.classList.remove('is-looking'); } };
    c.addEventListener('mouseenter', lock); c.addEventListener('mouseleave', unlock);
    c.addEventListener('focus', lock); c.addEventListener('blur', unlock);
  });
  // Random blinks
  const blink = (then?: () => void) => {
    logo.classList.add('is-blinking');
    setTimeout(() => { logo.classList.remove('is-blinking'); then?.(); }, 130);
  };
  const schedule = () => setTimeout(() => {
    if (!document.hidden) blink(Math.random() < 0.2 ? () => setTimeout(() => blink(), 180) : undefined);
    schedule();
  }, 2500 + Math.random() * 4500);
  schedule();
}

/* ---------- Wireframe 4: the header logo drops in once the big wordmark has gone ----------
   The big wordmark stays where it is and scrolls away with the page. Once it is fully out of view, the header
   lockup (emblem + wordmark) drops down into the top-left corner; scroll back up to the wordmark and it lifts
   away again. Shared as .logo-in on <html>; the motion itself is CSS (Header.astro). */
const bigMark = document.querySelector<HTMLElement>('[data-dock-mover]');
if (bigMark && document.documentElement.hasAttribute('data-dock')) {
  const root = document.documentElement;
  const headerH = () => document.querySelector<HTMLElement>('.site-header')?.offsetHeight ?? 56;
  let io: IntersectionObserver | null = null;
  const watch = () => {
    io?.disconnect();
    // Treat the strip under the sticky header as "out of view", so the logo arrives as the wordmark slips under it
    io = new IntersectionObserver(([e]) => root.classList.toggle('logo-in', !e.isIntersecting && e.boundingClientRect.top < 0),
      { rootMargin: `-${headerH()}px 0px 0px 0px` });
    io.observe(bigMark);
  };
  watch();
  window.addEventListener('resize', watch);
}

/* ---------- The small eye in the header blinks too ----------
   Every 3–8 seconds, now and then twice in a row. Skips while the tab is hidden or the logo is tucked away
   (homepage, before it drops in). Reduced motion: no blinking. */
const smallEye = document.querySelector<SVGSVGElement>('[data-blink-eye]');
if (smallEye && !reduceMotion) {
  const shown = () => !document.documentElement.hasAttribute('data-dock') || document.documentElement.classList.contains('logo-in');
  const blinkOnce = (then?: () => void) => {
    smallEye.classList.add('is-blinking');
    setTimeout(() => { smallEye.classList.remove('is-blinking'); then?.(); }, 130);
  };
  const next = () => setTimeout(() => {
    if (!document.hidden && shown()) blinkOnce(Math.random() < 0.25 ? () => setTimeout(() => blinkOnce(), 170) : undefined);
    next();
  }, 3000 + Math.random() * 5000);
  next();
}

/* ---------- Wireframe 4: capabilities image follows the list ----------
   Hovering, focusing or opening a capability crossfades the sticky image to that discipline's work and updates
   the little name tag. Touch: rows open as they scroll into view (see above), so the image follows that too. */
document.querySelectorAll<HTMLElement>('[data-cap-show]').forEach((sec) => {
  const shots = [...sec.querySelectorAll<HTMLElement>('[data-cap-shot]')];
  const tag = sec.querySelector<HTMLElement>('[data-cap-tag]');
  const items = [...sec.querySelectorAll<HTMLElement>('[data-expand-item]')];
  let current = 0;
  const show = (i: number) => {
    if (i === current || !shots[i]) return;
    shots[current]?.classList.remove('is-on'); shots[i].classList.add('is-on'); current = i;
    if (tag) tag.textContent = items[i]?.querySelector('.cap-name')?.textContent ?? '';
  };
  items.forEach((item, i) => {
    item.addEventListener('mouseenter', () => show(i));
    item.addEventListener('focusin', () => show(i));
    new MutationObserver(() => { if (item.classList.contains('is-open')) show(i); }).observe(item, { attributes: true, attributeFilter: ['class'] });
  });
});

/* ---------- Work page filters ----------
   One pill at a time: All, a capability, or client/personal. Matching cards stay, the rest hide; the ones that remain
   fade up gently. The choice goes in the address (?filter=illustration) so a filtered view can be shared. */
const workList = document.querySelector<HTMLElement>('[data-work-filter]');
if (workList) {
  const cards = [...workList.querySelectorAll<HTMLElement>('.w-card')];
  const pills = [...document.querySelectorAll<HTMLButtonElement>('.w-pill')];
  const empty = document.querySelector<HTMLElement>('[data-work-empty]');
  const status = document.querySelector<HTMLElement>('[data-work-status]');
  const apply = (id: string, fromUser: boolean) => {
    if (!pills.some((p) => p.dataset.filter === id)) id = 'all';
    pills.forEach((p) => p.setAttribute('aria-pressed', String(p.dataset.filter === id)));
    let shown = 0;
    cards.forEach((c) => {
      const match = id === 'all' || (c.dataset.tags ?? '').split(' ').includes(id);
      c.hidden = !match;
      c.classList.remove('is-entering');
      if (match) { shown++; if (fromUser && !reduceMotion) { void c.offsetWidth; c.classList.add('is-entering'); } }
    });
    if (empty) empty.hidden = shown > 0;
    if (status && fromUser) status.textContent = `${shown} project${shown === 1 ? '' : 's'} shown`;
    if (fromUser) {
      const url = new URL(location.href);
      if (id === 'all') url.searchParams.delete('filter'); else url.searchParams.set('filter', id);
      history.replaceState(null, '', url);
    }
  };
  document.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((b) => b.addEventListener('click', () => apply(b.dataset.filter!, true)));
  apply(new URL(location.href).searchParams.get('filter') ?? 'all', false);
}

/* ---------- Roll-over accordions (homepage capabilities) ----------
   With a mouse, moving onto a row and resting a moment opens it and closes the others; the last one stays open when the pointer
   leaves, so the list doesn't jump. A short delay stops rows flicking open as the pointer passes over them. */
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll<HTMLElement>('[data-hover-open]').forEach((panel) => {
    const items = [...panel.querySelectorAll<HTMLElement>('[data-expand-item]')];
    let t = 0, pending: HTMLElement | null = null;
    const open = (item: HTMLElement) => items.forEach((it) => {
      const on = it === item;
      it.classList.toggle('is-open', on);
      it.querySelector('[data-expand]')?.setAttribute('aria-expanded', String(on));
    });
    items.forEach((item) => {
      // mousemove rather than mouseenter: when a row opens and the list shifts under a still pointer, nothing fires,
      // so the next row doesn't open by itself
      item.addEventListener('mousemove', () => {
        if (item.classList.contains('is-open') || pending === item) return;
        clearTimeout(t); pending = item;
        t = window.setTimeout(() => { pending = null; open(item); }, 140);
      });
      item.addEventListener('mouseleave', () => { if (pending === item) { clearTimeout(t); pending = null; } });
    });
  });
}

/* ---------- About portrait: tap / keyboard swaps to the other photo (hover does it with a mouse) ---------- */
document.querySelectorAll<HTMLButtonElement>('[data-portrait]').forEach((b) => {
  b.addEventListener('click', () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')));
});

/* ---------- The 320° eye + the statement it reads (homepage) ----------
   1. Look-around: when the eye is mostly in view, its face slides across the front of the head (as in the owner's
      storyboard: level, narrowing toward the edges, pupil leading), from the far right end to the far left end, with
      pauses and a dart rather than an even glide, then settles facing the statement. It plays again if the eye has dropped back below the fold.
   2. Reading: after that, scrolling sweeps a yellow highlight across the statement's key phrases ([data-hl], in
      order, timed by length); the pupil follows the head of the highlight and the face turns a touch toward it.
   The page scrolls normally: nothing is pinned. Positions are in the drawing's own units (1200 × 1000).
   Reduced motion: the eye faces the text and the phrases are fully highlighted (CSS); nothing moves. */
const visionEye = document.querySelector<SVGSVGElement>('[data-vision-eye]');
if (visionEye) {
  const face = visionEye.querySelector<SVGGElement>('[data-ve-face]');
  const pupil = visionEye.querySelector<SVGGElement>('[data-ve-pupil]');
  const glint = visionEye.querySelector<SVGElement>('[data-ve-glint]');
  const lean = visionEye.querySelector<SVGGElement>('[data-ve-lean]');
  const story = document.querySelector<HTMLElement>('[data-read]');
  const marks = story ? [...story.querySelectorAll<HTMLElement>('[data-hl]')] : [];
  const lens = marks.map((m) => (m.textContent ?? '').length);
  const total = lens.reduce((s, n) => s + n, 0) || 1;
  const starts = lens.map((_, i) => lens.slice(0, i).reduce((s, n) => s + n, 0) / total);

  // Following the owner's storyboard: the face slides round the head on a level path (no tilt), narrowing as it
  // turns (cosθ) and sinking a touch toward the edge; at the far ends it sits just over the rim of the head. The
  // pupil pushes toward the side it's turning to; the glint rides along with the iris until it reaches the head's
  // left or right shoulder, then holds there.
  const HEAD_X = 599, R = 270, DROP = 25, IRIS_X = 523, IRIS_Y = 380, GLINT_X = 604, GLINT_MIN = 434, GLINT_MAX = 790;
  const REST = 72, READ = -22;                                 // degrees: idle at the far right end; reading pose faces the text
  let faceX = IRIS_X, faceY = IRIS_Y, faceS = 0;
  const setFace = (deg: number) => {
    const a = (deg * Math.PI) / 180, c = Math.cos(a);
    faceS = Math.sin(a); faceX = HEAD_X + R * faceS; faceY = IRIS_Y + DROP * (1 - c);
    face?.setAttribute('transform', `translate(${faceX.toFixed(1)} ${faceY.toFixed(1)}) scale(${Math.max(c, 0.001).toFixed(3)} 1) translate(${-IRIS_X} ${-IRIS_Y})`);
    if (face) face.style.visibility = c > 0.03 ? '' : 'hidden';
  };
  // The look-around, paced like a glance rather than a turntable: a beat at the right end, an unhurried turn to the
  // front and a pause (with a blink), a quick dart to the far left end that overshoots a touch and holds, then a
  // calm turn back onto the statement. [time ms, angle, easing]
  const inOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const outBack = (k: number) => { const s = 1.4; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
  const SWEEP: [number, number, (k: number) => number][] = [
    [0, REST, inOut], [350, REST, inOut],          // beat
    [1100, 6, inOut], [1650, 2, inOut],            // turn to the front, settle and pause
    [2050, -74, outBack], [2750, -72, inOut],      // dart to the far left end, overshoot, hold
    [3500, READ, inOut],                           // back onto the text
  ];
  const BLINK_AT = 1250, SWEEP_MS = SWEEP[SWEEP.length - 1][0];
  const sweepAt = (ms: number) => {
    for (let i = 1; i < SWEEP.length; i++) {
      const [t1, a1, e] = SWEEP[i], [t0, a0] = SWEEP[i - 1];
      if (ms <= t1) return a0 + (a1 - a0) * e(Math.min(1, Math.max(0, (ms - t0) / (t1 - t0))));
    }
    return READ;
  };

  if (reduceMotion) setFace(READ);
  else {
    setFace(REST);
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    let phi = REST, spinning = false, spun = false, armed = true, t0 = 0, blinked = false;
    let hv = 0, tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const seen = new Set<Element>();
    const shown = marks.map(() => -1);

    const blink = (then?: () => void) => {
      visionEye.classList.add('is-blinking');
      setTimeout(() => { visionEye.classList.remove('is-blinking'); then?.(); }, 130);
    };
    // Where the highlight's leading edge is on screen (walks the phrase's line boxes)
    const headPoint = (): [number, number] | null => {
      let k = -1;
      marks.forEach((_, i) => { if (shown[i] > 0) k = i; });
      if (k < 0) return null;
      const rects = [...marks[k].getClientRects()];
      let d = shown[k] * rects.reduce((s, r) => s + r.width, 0);
      for (const r of rects) { if (d <= r.width) return [r.left + d, r.top + r.height / 2]; d -= r.width; }
      const r = rects[rects.length - 1];
      return r ? [r.right, r.top + r.height / 2] : null;
    };
    const aim = (x: number, y: number) => {
      const r = visionEye.getBoundingClientRect();
      const k = r.width / 1200, ex = r.left + IRIS_X * k, ey = r.top + IRIS_Y * k;
      const dx = x - ex, dy = y - ey, d = Math.hypot(dx, dy) || 1, reach = Math.min(1, d / 420);
      tx = (dx / d) * reach; ty = (dy / d) * reach;
    };

    const frame = (now: number) => {
      if (spinning) {
        const ms = now - t0;
        phi = sweepAt(ms);
        if (!blinked && ms >= BLINK_AT) { blinked = true; blink(); }
        if (ms >= SWEEP_MS) { spinning = false; spun = true; phi = READ; }
      }
      // Reading progress: starts when the statement's top is low in the window, done when its bottom passes 45%
      let target = 0;
      if (story && spun) {
        const r = story.getBoundingClientRect();
        target = clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.4));
      }
      hv += (target - hv) * 0.12;
      if (Math.abs(target - hv) < 0.0005) hv = target;
      marks.forEach((m, i) => {
        const p = Math.round(clamp((hv - starts[i]) / (lens[i] / total)) * 1000) / 1000;
        if (p !== shown[i]) { shown[i] = p; m.style.setProperty('--p', String(p)); }
      });
      const at = spun ? headPoint() : null;
      if (at) aim(at[0], at[1]); else { tx = 0; ty = 0; }
      cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
      setFace(phi + cx * 8);
      // pupil: toward the side it's turning to, plus where it's reading (in the iris's own, narrowed, units)
      pupil?.setAttribute('transform', `translate(${(Math.max(-1, Math.min(1, faceS * 1.1 + cx * 0.5)) * 70).toFixed(1)} ${(cy * 34).toFixed(1)})`);
      const gx = Math.min(GLINT_MAX, Math.max(GLINT_MIN, faceX + 57)) - GLINT_X;
      glint?.setAttribute('transform', `translate(${gx.toFixed(1)} ${(faceY - IRIS_Y + cy * 6).toFixed(1)})`);
      lean?.setAttribute('transform', `translate(${(cx * 12).toFixed(1)} ${(cy * 8).toFixed(1)})`);
      raf = seen.size || spinning ? requestAnimationFrame(frame) : 0;
    };
    const run = () => { if (!raf) raf = requestAnimationFrame(frame); };

    new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target);
        if (e.target !== visionEye) continue;
        if (e.intersectionRatio >= 0.6 && armed && !spinning) { armed = false; spinning = true; blinked = false; t0 = performance.now(); }
        // Scrolled back up until the eye is below the fold: reset, so the look-around plays again
        if (!e.isIntersecting && e.boundingClientRect.top > 0 && !spinning) { armed = true; spun = false; phi = REST; }
      }
      run();
    }, { threshold: [0, 0.6] }).observe(visionEye);
    if (story) new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))); run(); }).observe(story);

    // Squint at the work
    document.querySelectorAll<HTMLElement>('[data-pf-card], .cap-full .cap').forEach((el) => {
      el.addEventListener('mouseenter', () => visionEye.classList.add('is-looking'));
      el.addEventListener('mouseleave', () => visionEye.classList.remove('is-looking'));
    });
    // Random blinks, now and then twice
    const next = () => setTimeout(() => {
      if (!document.hidden && !spinning) blink(Math.random() < 0.25 ? () => setTimeout(() => blink(), 170) : undefined);
      next();
    }, 2500 + Math.random() * 4500);
    next();
  }
}
