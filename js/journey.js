/* Immersive scroll journey
 * - Preloader that waits for the tour images
 * - Pinned GSAP timeline: scrolling moves a virtual camera through the home
 * - Mouse parallax, floating light motes, hotspots, chapter rail, HUD
 * - Custom cursor, magnetic buttons, 3D tilt on cards
 *
 * To change the story: edit the shots/captions in index.html (#journey)
 * and the timeline below. CHAPTERS lists when each chapter starts.
 */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const journey = $('#journey');
  if (!journey) return;
  const stage = $('.stage', journey);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;
  const hasGSAP = !!(window.gsap && window.ScrollTrigger);

  /* Chapters: [timeline time the chapter is "on screen", HUD label] */
  const CHAPTERS = [
    [0, 'Olive Hill · Arrival'],
    [3.0, 'Living room · 820 sq ft'],
    [5.2, 'Kitchen · Travertine & oak'],
    [7.2, 'Primary suite · East light'],
    [9.0, 'Spa bath · Carved stone'],
    [12.4, 'Evening · Blue hour'],
  ];
  const STARTS = [0, 2.4, 4.6, 6.6, 8.6, 10.6]; // when each chapter becomes active

  /* ---------------- Preloader ---------------- */
  const imgs = $$('.shot img', journey);
  const countEl = $('.pl-count span');
  const barEl = $('.pl-bar i');
  root.classList.add('is-loading');
  let done = 0;
  const tick = () => {
    done++;
    const p = Math.round((done / imgs.length) * 100);
    if (countEl) countEl.textContent = p;
    if (barEl) barEl.style.transform = `scaleX(${p / 100})`;
  };
  const waits = imgs.map((img) =>
    (img.complete ? Promise.resolve() : new Promise((r) => {
      img.addEventListener('load', r, { once: true });
      img.addEventListener('error', r, { once: true });
    })).then(tick)
  );
  Promise.race([Promise.all(waits), new Promise((r) => setTimeout(r, 8000))])
    .then(() => setTimeout(start, 250));

  function start() {
    root.classList.remove('is-loading');
    root.classList.add('is-ready');
    if (!hasGSAP) { root.classList.add('no-journey'); return; }
    if (window.ScrollTrigger) ScrollTrigger.refresh();
    if (!reduce) {
      gsap.from('.cap-title span', { y: 70, opacity: 0, duration: 1.3, stagger: 0.12, ease: 'expo.out', delay: 0.35 });
      gsap.from(['.c0 .eyebrow', '.cap-sub', '.rail', '.hud', '.skip-tour'], { opacity: 0, y: 20, duration: 1, stagger: 0.08, delay: 0.8 });
      gsap.from('.cam', { scale: 1.18, duration: 2.6, ease: 'expo.out' });
    }
  }

  if (!hasGSAP) return; // static gallery fallback (see .no-journey in CSS)
  gsap.registerPlugin(ScrollTrigger);

  /* ---------------- The camera timeline ---------------- */
  const S = (i) => $('.s' + i, journey);
  const C = (i) => $('.c' + i, journey);
  const capIn = { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' };
  const capOut = { autoAlpha: 0, y: -50, duration: 0.4, ease: 'power2.in' };
  const capFrom = { autoAlpha: 0, y: 60 };

  gsap.set(stage, { perspective: 1400 });
  gsap.set([C(1), C(2), C(3), C(4), C(5)], { autoAlpha: 0 });
  // explicit filter start values so GSAP interpolates them (never from 'none')
  gsap.set($$('.shot', journey), { filter: 'blur(0px) brightness(1)' });
  gsap.set(S(0), { transformOrigin: '50% 44%', scale: 1.05 });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: journey,
      start: 'top top',
      end: () => '+=' + window.innerHeight * 11,
      pin: true,
      scrub: reduce ? true : 1.2,
      invalidateOnRefresh: true,
      onUpdate: (self) => updateHud(self.progress),
    },
  });

  tl
    // ACT 1: the drone pushes in and flies through the open glass doors
    .to(C(0), { autoAlpha: 0, y: -80, duration: 0.8 }, 0.2)
    .to('.scroll-cue', { autoAlpha: 0, duration: 0.3 }, 0.1)
    .to(S(0), { scale: 1.5, duration: 1 }, 0)
    .to(S(0), { scale: 4.4, filter: 'blur(10px) brightness(1.35)', duration: 1.2, ease: 'power2.in' }, 1)
    .to('.fx-leak', { opacity: 0.9, duration: 0.6 }, 1.4)
    .to('.fx-leak', { opacity: 0, duration: 0.8 }, 2.0)
    .fromTo(S(1), { opacity: 0, scale: 1.55, filter: 'blur(12px) brightness(1)' }, { opacity: 1, scale: 1.15, filter: 'blur(0px) brightness(1)', duration: 1, ease: 'power2.out' }, 1.75)
    .set(S(0), { opacity: 0 }, 2.75)
    .fromTo(C(1), capFrom, capIn, 2.4)
    .to(S(1), { scale: 1.24, xPercent: -3, duration: 1.3 }, 2.75)
    .to(C(1), capOut, 3.6)

    // ACT 2: whip-pan into the kitchen
    .to(S(1), { xPercent: -16, opacity: 0, filter: 'blur(8px) brightness(1)', duration: 0.6, ease: 'power2.in' }, 4.0)
    .fromTo(S(2), { opacity: 0, xPercent: 14, scale: 1.2, filter: 'blur(8px) brightness(1)' }, { opacity: 1, xPercent: 0, scale: 1.12, filter: 'blur(0px) brightness(1)', duration: 0.7, ease: 'power2.out' }, 4.25)
    .fromTo(C(2), capFrom, capIn, 4.8)
    .to(S(2), { scale: 1.28, duration: 1.2 }, 4.95)
    .to(C(2), capOut, 5.8)

    // ACT 3: a flash of morning light, up to the primary suite
    .to('.fx-flash', { opacity: 0.9, duration: 0.3 }, 6.1)
    .to('.fx-flash', { opacity: 0, duration: 0.5 }, 6.4)
    .to(S(2), { opacity: 0, duration: 0.3 }, 6.3)
    .fromTo(S(3), { opacity: 0, scale: 1.3, yPercent: 6 }, { opacity: 1, scale: 1.12, yPercent: 0, duration: 0.9, ease: 'power2.out' }, 6.25)
    .fromTo(C(3), capFrom, capIn, 6.8)
    .to(S(3), { xPercent: -4, scale: 1.18, duration: 1.1 }, 7.15)
    .to(C(3), capOut, 7.8)

    // ACT 4: dissolve into the spa bath
    .fromTo(S(4), { opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1.1, duration: 0.8 }, 8.05)
    .set(S(3), { opacity: 0 }, 8.85)
    .fromTo(C(4), capFrom, capIn, 8.6)
    .to(S(4), { scale: 1.2, duration: 1 }, 8.85)
    .to(C(4), capOut, 9.5)

    // ACT 5: dusk falls, the camera pulls back outside
    .to(S(4), { filter: 'blur(0px) brightness(0.15)', duration: 0.6 }, 9.8)
    .fromTo(S(5), { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1.05, duration: 1.4, ease: 'power2.out' }, 10.1)
    .to('.fx-leak', { opacity: 0.5, duration: 1 }, 10.4)
    .set(S(4), { opacity: 0 }, 11.0)
    .fromTo(C(5), capFrom, { ...capIn, duration: 0.6 }, 10.9)
    .to({}, { duration: 1 }, 11.5); // hold on the final frame

  /* ---------------- HUD, rail, live hotspots ---------------- */
  const rail = $$('.rail button', journey);
  const shots = $$('.shot', journey);
  const hudRoom = $('.hud-room', journey);
  const hudCount = $('.hud-count', journey);
  const hudBar = $('.hud-bar i', journey);
  let current = -1;

  function updateHud(progress) {
    const t = progress * tl.duration();
    let ch = 0;
    STARTS.forEach((s, i) => { if (t >= s) ch = i; });
    hudBar.style.transform = `scaleX(${progress})`;
    if (ch === current) return;
    current = ch;
    rail.forEach((b, i) => { b.classList.toggle('active', i === ch); b.setAttribute('aria-current', i === ch ? 'step' : 'false'); });
    shots.forEach((s, i) => s.classList.toggle('live', i === ch));
    hudRoom.textContent = CHAPTERS[ch][1];
    hudCount.textContent = String(ch + 1).padStart(2, '0');
  }
  updateHud(0);

  rail.forEach((b, i) => b.addEventListener('click', () => {
    const st = tl.scrollTrigger;
    const y = st.start + (CHAPTERS[i][0] / tl.duration()) * (st.end - st.start);
    window.scrollTo({ top: Math.ceil(y), behavior: reduce ? 'auto' : 'smooth' });
  }));

  $$('.hotspot', journey).forEach((h) => h.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = !h.classList.contains('open');
    $$('.hotspot.open', journey).forEach((o) => o.classList.remove('open'));
    h.classList.toggle('open', open);
  }));
  document.addEventListener('click', () => $$('.hotspot.open', journey).forEach((o) => o.classList.remove('open')));

  /* ---------------- Mouse parallax (depth) ---------------- */
  if (finePointer && !reduce) {
    const camRX = gsap.quickTo('.cam', 'rotationX', { duration: 1.2, ease: 'power3' });
    const camRY = gsap.quickTo('.cam', 'rotationY', { duration: 1.2, ease: 'power3' });
    const camX = gsap.quickTo('.cam', 'x', { duration: 1.2, ease: 'power3' });
    const camY = gsap.quickTo('.cam', 'y', { duration: 1.2, ease: 'power3' });
    const capX = gsap.quickTo('.caps', 'x', { duration: 1, ease: 'power3' });
    const capY = gsap.quickTo('.caps', 'y', { duration: 1, ease: 'power3' });
    stage.addEventListener('pointermove', (e) => {
      const nx = e.clientX / innerWidth - 0.5;
      const ny = e.clientY / innerHeight - 0.5;
      camRY(nx * 5); camRX(-ny * 3.5); camX(nx * -24); camY(ny * -16);
      capX(nx * 18); capY(ny * 12);
    });
    stage.addEventListener('pointerleave', () => { camRX(0); camRY(0); camX(0); camY(0); capX(0); capY(0); });
  }

  /* ---------------- Floating light motes ---------------- */
  const canvas = $('.motes', journey);
  if (canvas && !reduce) {
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    let w, h, motes = [], running = false, raf;
    const resize = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(70, (w * h) / 22000));
      motes = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h, r: 0.6 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 0.15, vy: -0.08 - Math.random() * 0.25,
        a: 0.15 + Math.random() * 0.5, p: Math.random() * Math.PI * 2,
      }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.x += m.vx; m.y += m.vy; m.p += 0.02;
        if (m.y < -10) { m.y = h + 10; m.x = Math.random() * w; }
        if (m.x < -10) m.x = w + 10; else if (m.x > w + 10) m.x = -10;
        const alpha = m.a * (0.6 + 0.4 * Math.sin(m.p));
        const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 4);
        g.addColorStop(0, `rgba(255,214,160,${alpha})`);
        g.addColorStop(1, 'rgba(255,214,160,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r * 4, 0, Math.PI * 2); ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    resize();
    window.addEventListener('resize', resize);
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) { running = true; draw(); }
      else if (!e.isIntersecting && running) { running = false; cancelAnimationFrame(raf); }
    }).observe(stage);
  }

  /* ---------------- Custom cursor ---------------- */
  if (finePointer && !reduce) {
    root.classList.add('has-cursor');
    const cur = $('.cursor');
    const label = $('.cursor-ring span');
    const dotX = gsap.quickTo('.cursor-dot', 'x', { duration: 0.08 });
    const dotY = gsap.quickTo('.cursor-dot', 'y', { duration: 0.08 });
    const ringX = gsap.quickTo('.cursor-ring', 'x', { duration: 0.45, ease: 'power3' });
    const ringY = gsap.quickTo('.cursor-ring', 'y', { duration: 0.45, ease: 'power3' });
    const interactive = 'a, button, input, select, textarea, label, .hotspot, .card';
    window.addEventListener('pointermove', (e) => {
      dotX(e.clientX); dotY(e.clientY); ringX(e.clientX); ringY(e.clientY);
      const t = e.target;
      const over = t.closest && t.closest(interactive);
      const inTour = !over && t.closest && t.closest('.stage');
      cur.classList.toggle('hover', !!over);
      cur.classList.toggle('drag', !!inTour);
      label.textContent = inTour ? 'Scroll' : '';
    });
    document.addEventListener('pointerleave', () => gsap.to(cur, { opacity: 0, duration: 0.2 }));
    document.addEventListener('pointerenter', () => gsap.to(cur, { opacity: 1, duration: 0.2 }));
  }

  /* ---------------- Magnetic buttons + 3D tilt cards ---------------- */
  if (finePointer && !reduce) {
    $$('.btn').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.18}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`;
      });
      b.addEventListener('pointerleave', () => { b.style.translate = ''; });
    });

    const tilt = (el, lift) => {
      el.classList.add('tilt');
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateY(${nx * 8}deg) rotateX(${-ny * 8}deg) translateY(${lift}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    };
    // listing cards are rendered by main.js, which runs before this file
    $$('.card').forEach((c) => tilt(c, -8));
    $$('.hood').forEach((c) => tilt(c, 0));
  }
})();
