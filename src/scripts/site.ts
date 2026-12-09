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
   project aims it at that card and, at random, the lids close a little into a squint or the pupil opens wide (CSS). It blinks every 2.5–7s on its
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
  let tx = 0, ty = 0, cx = 0, cy = 0, lerp = 0.12, running = false, locked: HTMLElement | null = null, intro = false;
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
    cx += (tx - cx) * lerp; cy += (ty - cy) * lerp;
    pupil.setAttribute('transform', `translate(${cx.toFixed(2)} ${cy.toFixed(2)})`);
    // The highlight is a reflection of a fixed light, so it travels the same way but only about a third as far
    glint?.setAttribute('transform', `translate(${(cx * 0.35).toFixed(2)} ${(cy * 0.3).toFixed(2)})`);
    if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.05) requestAnimationFrame(tick); else running = false;
  };
  const aimAtCard = (c: HTMLElement) => { const r = c.getBoundingClientRect(); aimAt(r.left + r.width / 2, r.top + r.height / 2); };
  function follow() { if (locked) { aimAtCard(locked); requestAnimationFrame(follow); } }
  window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !locked && !intro) aimAt(e.clientX, e.clientY); }, { passive: true });
  pf?.querySelectorAll<HTMLElement>('[data-pf-card]').forEach((c) => {
    // Each card gets a fresh reaction, at random: a squint (sizing it up) or wide-eyed (the pupil opens right up)
    const lock = () => {
      const was = locked; locked = c;
      pf.classList.remove('is-looking', 'is-wide');
      pf.classList.add(Math.random() < 0.5 ? 'is-looking' : 'is-wide');
      aimAtCard(c); if (!was) requestAnimationFrame(follow);
    };
    const unlock = () => { if (locked === c) { locked = null; pf.classList.remove('is-looking', 'is-wide'); } };
    c.addEventListener('mouseenter', lock); c.addEventListener('mouseleave', unlock);
    c.addEventListener('focus', lock); c.addEventListener('blur', unlock);
  });
  // Random blinks
  const blink = (then?: () => void) => {
    logo.classList.add('is-blinking');
    setTimeout(() => { logo.classList.remove('is-blinking'); then?.(); }, 130);
  };
  const schedule = () => setTimeout(() => {
    if (!document.hidden && !intro) blink(Math.random() < 0.2 ? () => setTimeout(() => blink(), 180) : undefined);
    schedule();
  }, 2500 + Math.random() * 4500);
  schedule();

  /* ---------- Logo intro, as the loader lifts: "fisheye" ----------
     The wordmark arrives through a fisheye lens and relaxes flat (see fisheye below); the "o" is shut while it
     warps and opens once it's flat. Then the campaign reel rises in under it. First load only (it runs off the
     loader); reduced motion has no loader, so no intro. */
  const EASE = getComputedStyle(document.documentElement).getPropertyValue('--ease-entrance').trim() || 'cubic-bezier(0.23, 1, 0.32, 1)';
  const reel = document.querySelector<HTMLElement>('.hd-reel');
  // base: after the loader, wait until its sheet has mostly faded so the entrance is actually seen
  const base = 320;
  let raf = 0;
  const at = (ms: number, fn: () => void) => { window.setTimeout(fn, base + ms); };
  const reelIn = (delay: number) => {
    reel?.animate([{ opacity: 0, transform: 'translateY(2rem)' }, { opacity: 1, transform: 'none' }], { delay: base + delay, duration: 900, easing: EASE, fill: 'backwards' });
  };

  /* Lens edges: the wordmark arrives as if seen through a wide lens whose rims sit at the left and right edges.
     The middle stays clean and true to size; toward each end the letters are magnified (much wider, taller),
     smeared and fringed blue/orange like chromatic aberration. Then the lens relaxes and it lands flat and sharp.
     One SVG filter on the wordmark: a displacement map drawn once on a canvas (strength = the filter's scale),
     three offset copies multiplied together for the colour fringes, and a blur faded in toward the ends by a
     second canvas mask. Removed at the end, so the final logo is the crisp vector. */
  const VB = logo.viewBox.baseVal;
  // Filter region: a little past the art sideways, well past it vertically (the ends grow tall)
  const LX = VB.x - 40, LY = VB.y - VB.height, LW = VB.width + 80, LH = VB.height * 3;
  const CX = VB.x + VB.width / 2, CY = VB.y + VB.height / 2, RX = VB.width / 2;
  const MAG_X = 0.46, MAG_Y = 0.55;   // full-strength lens: horizontal / vertical magnification toward the ends
  const MAP_S = 360;                  // displacement range the map is encoded for (user units)
  const CA = 0.15;                    // colour fringe: the blue and orange copies are warped this much more / less
  const EDGE_BLUR = [16, 5];          // smear at the ends (wider than tall, like the lens drags it sideways)
  let maps: [string, string] | null = null;
  const drawMaps = () => {
    if (maps) return maps;
    const W = 1000, H = Math.round(W * LH / LW);
    const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
    const cv = mk(), mv = mk();
    const g = cv.getContext('2d')!, img = g.createImageData(W, H);
    const gm = mv.getContext('2d')!, mimg = gm.createImageData(W, H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = LX + (i + 0.5) / W * LW, y = LY + (j + 0.5) / H * LH;
      const n2 = Math.min(1, ((x - CX) / RX) ** 2), n4 = n2 * n2;
      // Sample nearer the middle toward the ends (magnify), unchanged in the middle and at the very rim
      const dx = -(x - CX) * MAG_X * (n2 - n4) * 2.2;
      const dy = -(y - CY) * MAG_Y * n4;
      const o = (j * W + i) * 4;
      img.data[o] = Math.max(0, Math.min(255, Math.round((0.5 + dx / MAP_S) * 255)));
      img.data[o + 1] = Math.max(0, Math.min(255, Math.round((0.5 + dy / MAP_S) * 255)));
      img.data[o + 3] = 255;
      const n = Math.sqrt(n2), m = Math.max(0, Math.min(1, (n - 0.4) / 0.5));
      mimg.data[o + 3] = Math.round(m * m * (3 - 2 * m) * 255);   // blur mask: none in the middle, full at the ends
    }
    g.putImageData(img, 0, 0); gm.putImageData(mimg, 0, 0);
    return (maps = [cv.toDataURL(), mv.toDataURL()]);
  };
  let cleanupLens = () => {};
  type LensOpts = { dur: number; ease: (t: number) => number };
  const lensSvg = (o: LensOpts) => {   // fallback where WebGL isn't available
    const art = logo.querySelector<SVGGElement>('[data-intro-art]');
    if (!art) return;
    cleanupLens(); cancelAnimationFrame(raf);
    const NS = 'http://www.w3.org/2000/svg';
    const defs = logo.querySelector('defs')!;
    const el = (tag: string, attrs: Record<string, string | number>, parent?: Element) => {
      const n = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k2, v]) => n.setAttribute(k2, String(v))); parent?.appendChild(n); return n;
    };
    const [mapUrl, maskUrl] = drawMaps();
    const filter = el('filter', { id: 'lg-lens', filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', x: LX, y: LY, width: LW, height: LH, 'color-interpolation-filters': 'sRGB' }, defs);
    const box = { x: LX, y: LY, width: LW, height: LH, preserveAspectRatio: 'none' };
    el('feImage', { ...box, result: 'map' }, filter).setAttribute('href', mapUrl);
    el('feImage', { ...box, result: 'mask' }, filter).setAttribute('href', maskUrl);
    const disp = (k: number, r: string) => el('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale: MAP_S * k, xChannelSelector: 'R', yChannelSelector: 'G', result: r }, filter);
    const dBlue = disp(1 + CA, 'db'), dOrange = disp(1 - CA, 'do'), dMain = disp(1, 'dm');
    el('feColorMatrix', { in: 'db', type: 'matrix', values: '0 0 0 0 0.08  0 0 0 0 0.38  0 0 0 0 1  0 0 0 1 0', result: 'blue' }, filter);
    el('feColorMatrix', { in: 'do', type: 'matrix', values: '0 0 0 0 1  0 0 0 0 0.58  0 0 0 0 0.1  0 0 0 1 0', result: 'orange' }, filter);
    el('feBlend', { in: 'blue', in2: 'orange', mode: 'multiply', result: 'fringe' }, filter);
    el('feBlend', { in: 'dm', in2: 'fringe', mode: 'multiply', result: 'ca' }, filter);
    const smear = el('feGaussianBlur', { in: 'ca', stdDeviation: EDGE_BLUR.join(' '), result: 'soft' }, filter);
    el('feComposite', { in: 'soft', in2: 'mask', operator: 'in', result: 'softEnds' }, filter);
    el('feComposite', { in: 'ca', in2: 'mask', operator: 'out', result: 'sharpMid' }, filter);
    // Add (not layer) the two halves of the mask, so the crossfade keeps full ink with no grey band
    el('feComposite', { in: 'sharpMid', in2: 'softEnds', operator: 'arithmetic', k1: 0, k2: 1, k3: 1, k4: 0 }, filter);
    art.setAttribute('filter', 'url(#lg-lens)');
    logo.classList.add('is-blinking');
    logo.style.overflow = 'visible';    // the magnified ends grow past the wordmark's box
    cleanupLens = () => { art.removeAttribute('filter'); filter.remove(); logo.style.removeProperty('opacity'); logo.style.removeProperty('overflow'); cleanupLens = () => {}; };
    const t0 = performance.now() + base;
    const frame = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - t0) / o.dur)), e = o.ease(t), k = 1 - e;
      logo.style.opacity = String(Math.min(1, t * 7));   // in quickly, so the lens is seen at full strength
      dMain.setAttribute('scale', (MAP_S * k).toFixed(2));
      dBlue.setAttribute('scale', (MAP_S * k * (1 + CA)).toFixed(2));
      dOrange.setAttribute('scale', (MAP_S * k * (1 - CA)).toFixed(2));
      smear.setAttribute('stdDeviation', `${(EDGE_BLUR[0] * k).toFixed(2)} ${(EDGE_BLUR[1] * k).toFixed(2)}`);
      if (t < 1) raf = requestAnimationFrame(frame); else cleanupLens();
    };
    frame(performance.now());
    raf = requestAnimationFrame(frame);
    at(o.dur + 120, () => logo.classList.remove('is-blinking'));   // flat, then the eye opens
    at(o.dur + 650, () => { intro = false; });
    reelIn(o.dur - 700);
  };
  /* The same lens on the GPU (WebGL): smooth sampling between pixels, so no stair-stepped edges, and cheap enough to
     hold 60fps. The wordmark is drawn once into a texture as a silhouette (the eye is shut during the intro, so it's
     all one colour); a shader warps, fringes and smears it on a canvas laid exactly over the logo and multiplied
     onto the page. When the lens is flat the canvas goes and the real vector logo is shown. */
  const VERT = 'attribute vec2 a;varying vec2 uv;void main(){uv=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
  const FRAG = `precision highp float;
varying vec2 uv;
uniform sampler2D tex;uniform vec4 region;uniform vec3 lens;uniform vec2 mag;uniform float k;uniform float ca;uniform vec2 blur;uniform vec3 fg;
float A(vec2 p){vec2 t=(p-region.xy)/region.zw;if(t.x<0.||t.y<0.||t.x>1.||t.y>1.)return 0.;return texture2D(tex,t).a;}
void main(){
  vec2 p=region.xy+vec2(uv.x,1.-uv.y)*region.zw;
  float nx=(p.x-lens.x)/lens.z;float n2=min(1.,nx*nx);float n4=n2*n2;
  vec2 d=vec2(-(p.x-lens.x)*mag.x*(n2-n4)*2.2,-(p.y-lens.y)*mag.y*n4)*k;
  float m=smoothstep(.4,.9,sqrt(n2));vec2 b=blur*k*m;
  float aM=0.,aB=0.,aO=0.,wt=0.;
  for(int i=0;i<15;i++){
    float f=float(i)/14.*2.-1.;float w=exp(-f*f*2.);
    vec2 o=vec2(f*b.x*2.,(fract(float(i)*.618)*2.-1.)*b.y*2.);
    aM+=w*A(p+d+o);aB+=w*A(p+d*(1.+ca)+o);aO+=w*A(p+d*(1.-ca)+o);wt+=w;
  }
  aM/=wt;aB/=wt;aO/=wt;
  vec3 c=mix(vec3(1.),fg,aM)*mix(vec3(1.),vec3(.08,.38,1.),max(aB-aM,0.))*mix(vec3(1.),vec3(1.,.58,.1),max(aO-aM,0.));
  gl_FragColor=vec4(c,1.);
}`;
  const fisheye = (o: LensOpts) => {
    cleanupLens(); cancelAnimationFrame(raf);
    const rect = logo.getBoundingClientRect();
    const ppu = rect.width / VB.width, dpr = Math.min(2, window.devicePixelRatio || 1);
    const cv = document.createElement('canvas');
    const gl = cv.getContext('webgl', { premultipliedAlpha: false, antialias: false });
    if (!gl) { lensSvg(o); return; }
    const W = Math.round(LW * ppu * dpr), H = Math.round(LH * ppu * dpr);
    cv.width = W; cv.height = H;
    cv.setAttribute('aria-hidden', 'true');
    Object.assign(cv.style, {
      position: 'absolute', left: `${rect.left + scrollX + (LX - VB.x) * ppu}px`, top: `${rect.top + scrollY + (LY - VB.y) * ppu}px`,
      width: `${LW * ppu}px`, height: `${LH * ppu}px`, pointerEvents: 'none', zIndex: '5', mixBlendMode: 'multiply', opacity: '0',
    });
    logo.style.opacity = '0';
    logo.classList.add('is-blinking');
    // Silhouette of the wordmark (eye shut) at canvas resolution
    // Ink colour divided by the page colour, so multiplying onto the page gives exactly the logo's colour
    const rgb = (c: string, d: string) => (c.match(/[\d.]+/g) || d.split(',')).slice(0, 3).map((v) => Number(v) / 255);
    const ink = rgb(getComputedStyle(logo).color, '17,17,17'), page = rgb(getComputedStyle(document.body).backgroundColor, '255,255,255');
    const fgc = ink.map((v, i) => Math.min(1, v / Math.max(0.01, page[i])));
    const body = logo.innerHTML;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${LX} ${LY} ${LW} ${LH}" width="${W}" height="${H}"><style>*{fill:#000;stroke:none}.lg-ring{stroke:#000;stroke-width:.8}.lg-glint,.lg-pupil{display:none}</style>${body}</svg>`;
    const img = new Image();
    let done = false;
    cleanupLens = () => { done = true; cv.remove(); logo.style.removeProperty('opacity'); cleanupLens = () => {}; };
    img.onerror = () => { if (!done) { cleanupLens(); lensSvg(o); } };
    img.onload = () => {
      if (done) return;
      const c2 = document.createElement('canvas'); c2.width = W; c2.height = H;
      c2.getContext('2d')!.drawImage(img, 0, 0, W, H);
      const sh = (type: number, src: string) => { const x = gl.createShader(type)!; gl.shaderSource(x, src); gl.compileShader(x); return x; };
      const prog = gl.createProgram()!;
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { cleanupLens(); lensSvg(o); return; }
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c2);
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((p2) => gl.texParameteri(gl.TEXTURE_2D, p2, gl.CLAMP_TO_EDGE));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      const u = (n: string) => gl.getUniformLocation(prog, n);
      gl.uniform4f(u('region'), LX, LY, LW, LH);
      gl.uniform3f(u('lens'), CX, CY, RX);
      gl.uniform2f(u('mag'), MAG_X, MAG_Y);
      gl.uniform1f(u('ca'), CA);
      gl.uniform3f(u('fg'), fgc[0], fgc[1], fgc[2]);
      const uK = u('k'), uBlur = u('blur');
      gl.viewport(0, 0, W, H);
      document.body.appendChild(cv);
      const t0 = performance.now() + base;
      const frame = (now: number) => {
        if (done) return;
        const t = Math.min(1, Math.max(0, (now - t0) / o.dur)), k = 1 - o.ease(t);
        cv.style.opacity = String(Math.min(1, t * 7));
        gl.uniform1f(uK, k);
        gl.uniform2f(uBlur, EDGE_BLUR[0] * k, EDGE_BLUR[1] * k);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (t < 1) raf = requestAnimationFrame(frame); else cleanupLens();   // flat: hand back to the vector logo
      };
      frame(performance.now());
      raf = requestAnimationFrame(frame);
      at(o.dur + 120, () => logo.classList.remove('is-blinking'));   // flat, then the eye opens
      at(o.dur + 650, () => { intro = false; });
      reelIn(o.dur - 700);
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  };
  const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);
  const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const LENSES: Record<string, LensOpts> = {
    a: { dur: 1800, ease: easeOutQuart },   // A: the lens relaxes straight away and settles gently
    b: { dur: 2200, ease: inOut },          // B: holds at full strength a beat, then flattens
  };
  // TEMP switcher (wireframe only) to compare A and B; remove once one is chosen
  let pick = 'a';
  try { pick = sessionStorage.getItem('lens') === 'b' ? 'b' : 'a'; } catch { /* storage blocked */ }
  const switcher = document.createElement('div');
  switcher.setAttribute('style', 'position:fixed;left:1rem;bottom:1rem;z-index:50;display:flex;gap:.25rem;padding:.3rem;border-radius:999px;background:var(--fg);font:500 .75rem/1 var(--font-body)');
  const btn = (label: string, fn: () => void) => {
    const b2 = document.createElement('button'); b2.type = 'button'; b2.textContent = label;
    b2.setAttribute('style', 'border:0;border-radius:999px;padding:.5rem .8rem;cursor:pointer;font:inherit');
    b2.addEventListener('click', fn); switcher.appendChild(b2); return b2;
  };
  const paint = () => switcher.querySelectorAll<HTMLButtonElement>('[data-k]').forEach((x) => {
    const on = x.dataset.k === pick; x.style.background = on ? 'var(--bg)' : 'transparent'; x.style.color = on ? 'var(--fg)' : 'var(--bg)';
  });
  const replay = () => { scrollTo({ top: 0 }); intro = true; fisheye(LENSES[pick]); };
  (['a', 'b'] as const).forEach((k2) => { const b2 = btn(k2 === 'a' ? 'Lens A' : 'Lens B', () => { pick = k2; try { sessionStorage.setItem('lens', k2); } catch { /* */ } paint(); replay(); }); b2.dataset.k = k2; });
  const rp = btn('Replay', replay); rp.style.background = 'transparent'; rp.style.color = 'var(--bg)';
  paint(); document.body.appendChild(switcher);

  const runIntro = () => {
    intro = true;
    fisheye(LENSES[pick]);
    document.documentElement.classList.remove('intro-pending');   // the first (hidden) frame is already set
  };
  if (document.documentElement.classList.contains('intro-pending')) {
    if ((window as unknown as { __introReady?: boolean }).__introReady) runIntro();
    else window.addEventListener('intro:reveal', runIntro, { once: true });
  }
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

/* ---------- About portrait: tap / keyboard swaps to the other photo (hover does it with a mouse) ---------- */
document.querySelectorAll<HTMLButtonElement>('[data-portrait]').forEach((b) => {
  b.addEventListener('click', () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')));
});

/* ---------- The 320° eye (Work page; reads a statement if the page has one) ----------
   1. Look-around: when the eye is mostly in view, the iris glances back and forth inside the black head at varying
      pace (drift, pause, quick glance, dart), the pupil leading the way it moves, then settles facing the statement. It plays again if the eye has dropped back below the fold.
   2. Reading: after that, scrolling sweeps a yellow highlight across the statement's key phrases ([data-hl], in
      order, timed by length); the pupil follows the head of the highlight and the face turns a touch toward it.
   3. Then it follows the cursor (mouse only): the pupil aims at it and the face slides along the head toward it;
      when the pointer leaves the window it settles back facing the text.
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

  // The face (iris, pupil, lids) slides left and right inside the black head, keeping its shape. Its travel is
  // measured from the drawing so it never crosses the head's edge: from 28 units left of where it's drawn (the head
  // narrows toward the top corners there) to 175 right. The glint rides on the iris.
  const IRIS_X = 523, IRIS_Y = 380, MIN_DX = -28, MAX_DX = 175;
  const REST = 160, READ = 0;                                   // idle off to the right; reading pose = as drawn, facing the text
  let faceDX = REST;
  const setFace = (dx: number) => {
    faceDX = Math.min(MAX_DX, Math.max(MIN_DX, dx));
    face?.setAttribute('transform', `translate(${faceDX.toFixed(1)} 0)`);
  };
  // The look-around, back and forth at varying pace: a beat, an unhurried drift toward the middle and a pause (with a
  // blink), a quick glance back right, a hold, a dart all the way left that overshoots a touch, then easing onto the
  // statement. [time ms, position, easing]
  const inOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const outBack = (k: number) => { const s = 1.3; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
  const SWEEP: [number, number, (k: number) => number][] = [
    [0, REST, inOut], [400, REST, inOut],          // beat
    [1150, 70, inOut], [1550, 70, inOut],          // slow drift to the middle, pause
    [1800, 168, outBack], [2300, 168, inOut],      // quick glance back right, hold
    [2750, -24, outBack], [3150, -24, inOut],      // dart all the way left, hold
    [3700, READ, inOut],                           // settle on the text
  ];
  const BLINK_AT = 1350, SWEEP_MS = SWEEP[SWEEP.length - 1][0];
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
    let phi = REST, lastPhi = REST, spinning = false, spun = false, armed = true, t0 = 0, blinked = false;
    let hv = 0, tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    let ptr: [number, number] | null = null;
    window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { ptr = [e.clientX, e.clientY]; run(); } }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => { ptr = null; run(); });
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
        lastPhi = phi; phi = sweepAt(ms);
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
      if (at) aim(at[0], at[1]);
      else if (spinning) { tx = Math.max(-1, Math.min(1, (phi - lastPhi) / 6)); ty = 0; }   // pupil leads the way it's moving
      else if (spun && ptr) {
        // Follow the cursor: the pupil aims at it, and the face slides along the head toward its side of the eye
        aim(ptr[0], ptr[1]);
        const r = visionEye.getBoundingClientRect(), ex = r.left + (IRIS_X / 1200) * r.width;
        const nx = Math.max(-1, Math.min(1, (ptr[0] - ex) / (r.width * 0.9)));
        phi += ((nx < 0 ? nx * -MIN_DX : nx * MAX_DX * 0.85) - phi) * 0.08;
      }
      else { tx = 0; ty = 0; if (spun) phi += (READ - phi) * 0.08; }
      cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
      setFace(phi + (spun ? cx * 12 : 0));
      // Pupil travel, measured so a yellow rim of at least 16 units always shows round it: 20 either side, 12 up,
      // 40 down (the iris is deeper below the pupil), clamped to that ellipse
      { const n = Math.hypot(cx, cy), k = n > 1 ? 1 / n : 1;
        const px = cx * k * 20, py = cy * k * (cy < 0 ? 12 : 40);
        pupil?.setAttribute('transform', `translate(${px.toFixed(1)} ${py.toFixed(1)})`); }
      glint?.setAttribute('transform', `translate(${(faceDX + cx * 10).toFixed(1)} ${(cy * 6).toFixed(1)})`);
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
    document.querySelectorAll<HTMLElement>('[data-pf-card], .cap-full .cap, .w-link').forEach((el) => {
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
