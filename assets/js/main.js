/*
  OBSIDIAN — The Vault of Light
  Interaction engine. No framework; Lenis (smooth scroll) is optional and
  loaded from a CDN. Everything degrades gracefully without it.
*/
(() => {
  "use strict";

  const Sound = window.ObsidianSound;
  const Haptics = window.ObsidianHaptics;
  const LOTS = window.OBSIDIAN_LOTS || [];
  const N = LOTS.length;

  const root = document.documentElement;
  const body = document.body;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const tallHero = matchMedia("(max-aspect-ratio: 4/5)");

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const pad = (n) => String(n).padStart(2, "0");
  const now = () => performance.now();

  if (!fine) root.classList.add("is-touch");
  if (fine && !reduced) root.classList.add("has-cursor");

  const kindLabel = (l) => (l.kind === "moto" ? "Motorcycle" : "Automobile");
  const vSrc = (l, w) => `assets/img/v/${l.id}-${w}.webp`;
  const vSet = (l) => `${vSrc(l, 1000)} 1000w, ${vSrc(l, 2000)} 2000w`;
  const dSet = (l) => `assets/img/v/${l.id}-detail-900.webp 900w, assets/img/v/${l.id}-detail-1600.webp 1600w`;

  /* =========================================================
     MUSIC — the gramophone
     Browsers only allow sound after the visitor's first tap, click or key,
     so the music begins, softly, on that first touch.
     ========================================================= */
  const Music = Sound.music;
  const syncSound = () => {
    const on = Sound.enabled, playing = Music.playing, started = Music.started;
    root.classList.toggle("sound-on", on);
    root.classList.toggle("is-playing", playing);
    root.classList.toggle("music-waiting", on && !started);
    $$("[data-sound-toggle]").forEach((b) => b.setAttribute("aria-pressed", String(playing)));
    $$("[data-sound-label]").forEach((l) => (l.textContent = playing ? "on" : "off"));
    $$("[data-music-label]").forEach((l) => (l.textContent = on && !started ? "Play music" : playing ? "Music" : "Music off"));
  };
  syncSound();
  Sound.onChange(syncSound);
  $$("[data-sound-toggle]").forEach((b) =>
    b.addEventListener("click", () => {
      if (now() - Music.startedAt < 700) return;          // this very click just started the music
      Sound.unlock();
      if (Music.playing) Sound.set(false);
      else { Sound.set(true); Music.play(); }
    })
  );
  const firstTouch = (e) => {
    if (e.type === "keydown" && (e.key === "Tab" || e.key === "Escape" || e.key === "Shift")) return;
    Sound.unlock();
    if (Sound.enabled && !Music.started) Music.play();
    if (Music.started || !Sound.enabled) ["pointerdown", "pointerup", "keydown", "touchend"].forEach((ev) => removeEventListener(ev, firstTouch, true));
  };
  ["pointerdown", "pointerup", "keydown", "touchend"].forEach((ev) => addEventListener(ev, firstTouch, { capture: true, passive: true }));
  setTimeout(() => Music.prefetch(), 1800);                 // after the hero has painted

  /* =========================================================
     HOLD CONTROL — press and hold to commit
     ========================================================= */
  function Hold(btn, opts) {
    const ring = $(".hold__ring", btn);
    const TICKS = 60;
    const lines = [];
    const NS = "http://www.w3.org/2000/svg";
    for (let i = 0; i < TICKS; i++) {
      const a = (i / TICKS) * Math.PI * 2 - Math.PI / 2;
      const major = i % 5 === 0;
      const r1 = major ? 48 : 52, r2 = 58;
      const l = document.createElementNS(NS, "line");
      l.setAttribute("x1", (60 + Math.cos(a) * r1).toFixed(2));
      l.setAttribute("y1", (60 + Math.sin(a) * r1).toFixed(2));
      l.setAttribute("x2", (60 + Math.cos(a) * r2).toFixed(2));
      l.setAttribute("y2", (60 + Math.sin(a) * r2).toFixed(2));
      if (major) l.classList.add("is-major");
      ring.appendChild(l);
      lines.push(l);
    }
    const dur = reduced ? 0 : opts.duration || 1300;
    let p = 0, lit = 0, holding = false, done = false, raf = 0, last = 0, lastInput = 0;

    const setP = (v) => {
      v = clamp(v, 0, 1);
      p = v;
      btn.style.setProperty("--p", v.toFixed(3));
      const n = Math.round(v * TICKS);
      if (n !== lit) {
        const up = n > lit;
        for (let i = Math.min(n, lit); i < Math.max(n, lit); i++) lines[i].classList.toggle("is-lit", up);
        if (up && holding) {
          if (n % 2 === 0) Sound.tick(0.5 + v * 0.7);
          if (n % 10 === 0) Haptics.pulse(5);
        }
        lit = n;
      }
      if (opts.onProgress) opts.onProgress(v);
    };

    const frame = () => {
      const t = now();                       // own clock: rAF timestamps can be stale in throttled tabs
      const dt = clamp(t - last, 0, 250);
      last = t;
      if (holding) {
        setP(Math.min(1, p + dt / dur));
        Sound.humUpdate(p);
        if (p >= 1) { raf = 0; complete(); return; }
      } else {
        setP(Math.max(0, p - dt / (dur * 0.32)));
        if (p <= 0) { raf = 0; return; }
      }
      raf = requestAnimationFrame(frame);
    };
    const loop = () => { if (!raf) { last = now(); raf = requestAnimationFrame(frame); } };

    const start = () => {
      if (done || holding) return;
      holding = true;
      lastInput = now();
      btn.classList.add("is-holding");
      Sound.unlock(); Sound.press();
      if (opts.hum) Sound.humStart();
      Haptics.pulse(8);
      if (dur === 0) { complete(); return; }
      loop();
    };
    const stop = () => {
      if (!holding) return;
      holding = false;
      btn.classList.remove("is-holding");
      if (!done) { Sound.humStop(false); loop(); if (opts.onAbort && p > 0.04) opts.onAbort(p); }
    };
    const fail = () => {
      done = false; holding = false;
      btn.classList.remove("is-done", "is-holding");
      btn.classList.add("is-shake");
      setTimeout(() => btn.classList.remove("is-shake"), 520);
      loop();
    };
    const complete = () => {
      holding = false;
      btn.classList.remove("is-holding");
      if (opts.validate && !opts.validate()) {
        Sound.humStop(false); Sound.press(); Haptics.pulse([30, 50, 30]);
        fail();
        return;
      }
      done = true;
      setP(1);
      btn.classList.add("is-done");
      Sound.humStop(true); Sound.thunk();
      Haptics.pulse([14, 40, 26]);
      if (opts.onComplete) opts.onComplete();
    };

    btn.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      e.preventDefault();
      try { btn.setPointerCapture(e.pointerId); } catch (_) {}
      start();
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((ev) => btn.addEventListener(ev, () => { lastInput = now(); stop(); }));
    btn.addEventListener("keydown", (e) => {
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) start(); }
    });
    btn.addEventListener("keyup", (e) => {
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); lastInput = now(); stop(); }
    });
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    // A screen reader activates with a bare click (no pointer or key before it): honour it at once.
    // A real press always produces pointer/key events first, so a short tap never counts as a hold.
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      if (e.detail === 0 && !done && !holding && now() - lastInput > 400) { holding = true; complete(); }
    });

    return {
      reset() { done = false; btn.classList.remove("is-done"); setP(0); },
    };
  }

  /* =========================================================
     SMOOTH SCROLL (optional)
     ========================================================= */
  let lenis = null;
  if (window.Lenis && fine && !reduced) {
    lenis = new window.Lenis({ duration: 1.25, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
  }
  const scrollToEl = (el, offset = 0) => {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset, duration: 1.8 });
    else el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  /* =========================================================
     OPENING — monogram, name, then an iris opens onto the car.
     Plays by itself once per visit; any touch, key or scroll opens it at once.
     ========================================================= */
  const opening = $("#opening");
  const nav = $("#nav");
  let opened = false;
  let seen = false;
  try { seen = sessionStorage.getItem("obsidian:opened") === "1"; } catch (_) {}

  function reveal() {
    if (opened) return;
    opened = true;
    try { sessionStorage.setItem("obsidian:opened", "1"); } catch (_) {}
    root.classList.remove("is-gated");
    if (lenis) lenis.start();
    body.classList.add("is-ignited");
    Hero.ignite();
    opening.classList.add("is-open");
    setTimeout(() => { opening.hidden = true; }, 2100);
  }

  if (!opening || seen || reduced) {
    if (opening) opening.hidden = true;
    opened = true;
    body.classList.add("is-ignited");
  } else {
    root.classList.add("is-gated");
    if (lenis) lenis.stop();
    setTimeout(reveal, 3100);
    ["pointerdown", "keydown", "wheel", "touchstart"].forEach((ev) => addEventListener(ev, reveal, { once: true, passive: true }));
  }

  /* =========================================================
     HERO — the visitor holds the light
     ========================================================= */
  const Hero = (() => {
    const hero = $("#hero");
    const media = $(".hero__media", hero);
    const content = $(".hero__content", hero);
    let x = 62, y = 55, tx = 62, ty = 55, r = 0, tr = 0;
    let active = true, lit = false, flood = false, lastMove = -1e9, w = 1, h = 1;

    const measure = () => { w = hero.clientWidth; h = hero.clientHeight; };
    measure();
    addEventListener("resize", measure);
    new IntersectionObserver(([e]) => (active = e.isIntersecting)).observe(hero);

    const baseR = () => Math.max(w, h) * (tallHero.matches ? 0.42 : 0.3);

    const point = (cx, cy) => {
      const b = hero.getBoundingClientRect();
      if (cy < b.top || cy > b.bottom) return;
      tx = ((cx - b.left) / b.width) * 100;
      ty = ((cy - b.top) / b.height) * 100;
      lastMove = now();
    };
    addEventListener("pointermove", (e) => { if (active) point(e.clientX, e.clientY); }, { passive: true });
    hero.addEventListener("pointerdown", (e) => {
      if (e.target.closest("a,button")) return;
      point(e.clientX, e.clientY);
      if (e.pointerType === "mouse") { flood = true; Sound.sweep(); }
    });
    addEventListener("pointerup", () => (flood = false));

    // tilt to light (Android: no permission needed)
    addEventListener("deviceorientation", (e) => {
      if (!active || e.gamma == null || fine) return;
      tx = clamp(50 + e.gamma * 1.4, 10, 90);
      ty = clamp(62 + (e.beta - 50) * 0.7, 30, 92);
      lastMove = now();
    });

    return {
      ignite() { lit = true; },
      frame(t) {
        if (!active) return;
        if (now() - lastMove > 2600) {
          // idle: the light drifts slowly along the body, like a lamp carried past
          const k = t * 0.00028;
          if (tallHero.matches) { tx = 50 + Math.sin(k) * 30; ty = 72 + Math.sin(k * 1.7) * 9; }
          else { tx = 64 + Math.sin(k) * 24; ty = 56 + Math.sin(k * 1.9) * 10; }
        }
        tr = !lit ? 0 : flood ? Math.max(w, h) * 1.25 : baseR();
        const ease = now() - lastMove > 2600 ? 0.025 : 0.085;
        x = lerp(x, tx, ease); y = lerp(y, ty, ease);
        r = lerp(r, tr, flood ? 0.06 : 0.045);
        hero.style.setProperty("--lx", x.toFixed(2) + "%");
        hero.style.setProperty("--ly", y.toFixed(2) + "%");
        hero.style.setProperty("--lr", r.toFixed(1) + "px");
        const sy = scrollY;
        if (sy < h * 1.2) {
          media.style.transform = `translate3d(0, ${(sy * 0.28).toFixed(1)}px, 0) scale(${(1 + (sy / h) * 0.05).toFixed(4)})`;
          content.style.opacity = String(clamp(1 - sy / (h * 0.55), 0, 1));
        }
      },
    };
  })();
  if (opened) Hero.ignite();

  /* =========================================================
     CURSOR + LAMP + MAGNETIC
     ========================================================= */
  const Cursor = (() => {
    const el = $(".cursor");
    const ring = $(".cursor__ring", el), dot = $(".cursor__dot", el), label = $(".cursor__label", el);
    const lamp = $(".lamp");
    let mx = -100, my = -100, rx = -100, ry = -100, on = false;
    if (!root.classList.contains("has-cursor")) return { frame() {} };

    addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX; my = e.clientY;
      if (!on) { on = true; rx = mx; ry = my; lamp.classList.add("is-on"); el.classList.remove("is-hidden"); }
    }, { passive: true });
    document.addEventListener("mouseleave", () => { on = false; el.classList.add("is-hidden"); lamp.classList.remove("is-on"); });
    document.addEventListener("pointerover", (e) => {
      const t = e.target;
      if (!t.closest) return;
      const link = t.closest("a, button, select, .chip, [data-plate]");
      let lab = t.closest("[data-cursor]");
      if (lab && link && link !== lab && lab.contains(link)) lab = null;   // a button inside a labelled area
      el.classList.toggle("is-label", !!lab);
      el.classList.toggle("is-link", !lab && !!link);
      label.textContent = lab ? lab.getAttribute("data-cursor") : "";
    });

    return {
      frame() {
        if (!on) return;
        rx = lerp(rx, mx, 0.2); ry = lerp(ry, my, 0.2);
        ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
        label.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
        dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
        lamp.style.setProperty("--cx", rx + "px");
        lamp.style.setProperty("--cy", ry + "px");
      },
    };
  })();

  if (fine && !reduced) {
    $$("[data-magnetic]").forEach((m) => {
      m.addEventListener("pointermove", (e) => {
        const b = m.getBoundingClientRect();
        const dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2);
        m.style.transition = "transform .25s cubic-bezier(.16,1,.3,1)";
        m.style.transform = `translate(${dx * 0.18}px, ${dy * 0.3}px)`;
      });
      m.addEventListener("pointerleave", () => {
        m.style.transition = "transform .9s cubic-bezier(.16,1,.3,1)";
        m.style.transform = "";
      });
    });
  }

  /* =========================================================
     REVEALS
     ========================================================= */
  $$(".section-title, .road__title, .section-head, .viewing__intro").forEach((group) => {
    $$("[data-reveal]", group).forEach((el, i) => { if (!el.style.transitionDelay) el.style.transitionDelay = (i * 0.09).toFixed(2) + "s"; });
  });
  // Text that rises out of a .line starts clipped by it, so watch the visible .line instead.
  const revealHosts = new Map();
  $$("[data-reveal]").forEach((el) => {
    const host = el.parentElement.classList.contains("line") ? el.parentElement : el;
    if (!revealHosts.has(host)) revealHosts.set(host, []);
    revealHosts.get(host).push(el);
  });
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      revealHosts.get(e.target).forEach((el) => el.classList.add("is-in"));
      revealIO.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  revealHosts.forEach((_, host) => revealIO.observe(host));

  /* =========================================================
     MANIFESTO — words light up as you read
     ========================================================= */
  const Manifesto = (() => {
    const text = $("[data-words]");
    const line = $(".manifesto__line");
    if (!text) return { frame() {} };
    const words = text.textContent.trim().split(/\s+/);
    text.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(" ");
    text.setAttribute("aria-label", words.join(" "));
    const spans = $$(".w", text);
    spans.forEach((s) => s.setAttribute("aria-hidden", "true"));
    let litCount = -1, swept = false;
    return {
      frame() {
        const vh = innerHeight;
        const b = text.getBoundingClientRect();
        if (b.top < vh && b.bottom > 0) {
          const p = clamp((vh * 0.82 - b.top) / (b.height + vh * 0.32), 0, 1);
          const n = reduced ? spans.length : Math.round(p * spans.length * 1.04);
          if (n !== litCount) {
            spans.forEach((s, i) => s.classList.toggle("is-lit", i < n));
            litCount = n;
          }
        }
        const lb = line.getBoundingClientRect();
        if (lb.top < vh && lb.bottom > 0) {
          const q = clamp((vh - lb.top) / (vh * 0.75), 0, 1);
          line.style.setProperty("--reveal", (reduced ? 100 : q * 100).toFixed(1));
          if (q > 0.15 && !swept) { swept = true; Sound.sweep(); }
        }
      },
    };
  })();

  /* =========================================================
     ODOMETER
     ========================================================= */
  function odo(el, value, animate) {
    const chars = String(value).split("");
    if (!el._odo || el._odo.length !== chars.length) {
      el.textContent = "";
      el._odo = chars.map((ch) => {
        if (!/\d/.test(ch)) { el.appendChild(document.createTextNode(ch)); return null; }
        const d = document.createElement("span"); d.className = "odo__d";
        const s = document.createElement("span"); s.className = "odo__s";
        for (let k = 0; k < 10; k++) { const n = document.createElement("span"); n.textContent = k; s.appendChild(n); }
        d.appendChild(s); el.appendChild(d);
        return s;
      });
    }
    chars.forEach((ch, i) => {
      const s = el._odo[i];
      if (!s) return;
      s.style.transitionDelay = animate ? (i * 0.07).toFixed(2) + "s" : "0s";
      s.style.transitionDuration = animate ? "" : "0s";
      s.style.transform = `translateY(${-Number(ch)}em)`;
    });
  }

  /* =========================================================
     COLLECTION — stage, dial, chips
     ========================================================= */
  const Collection = (() => {
    const media = $("#stage-media");
    const imgs = $$(".stage__img", media);
    const info = $(".stage__info");
    const f = (k) => $(`[data-f="${k}"]`, info);
    const dial = $("#dial");
    const track = $("#dial-track");
    const firstMoto = Math.max(0, LOTS.findIndex((l) => l.kind === "moto"));
    const K = 10;
    const SIZES = "(min-width: 1180px) 62vw, 100vw";
    const srText = document.createElement("span");
    srText.className = "sr-only";
    f("year").after(srText);
    dial.setAttribute("data-lenis-prevent-wheel", "");

    let shown = -1, cur = 0, pending = null, imgTimer = 0, lastSweep = 0;
    const majors = [];

    /* ---- stage ---- */
    function setInfo(i, animate) {
      const l = LOTS[i];
      f("lot").textContent = pad(i + 1);
      f("kind").textContent = kindLabel(l);
      odo(f("year"), l.year, animate);
      srText.textContent = `${l.year}`;
      f("name").textContent = l.name;
      f("line").textContent = l.line;
      f("specs").innerHTML = l.specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
      if (animate) { info.classList.remove("is-changing"); void info.offsetWidth; info.classList.add("is-changing"); }
      $$(".chip[data-jump]").forEach((c) => c.classList.toggle("is-active", c.dataset.jump === l.kind));
      majors.forEach((m, k) => m.classList.toggle("is-active", k === i));
      dial.setAttribute("aria-valuenow", String(i + 1));
      dial.setAttribute("aria-valuetext", `Lot ${pad(i + 1)}: ${l.year} ${l.name}`);
    }

    function finishSwap() {
      const entering = imgs.find((im) => im.classList.contains("is-entering"));
      if (!entering) return;
      imgs.forEach((im) => { if (im !== entering) im.classList.remove("is-current"); });
      entering.classList.remove("is-entering", "is-back");
      entering.classList.add("is-current");
      cur = imgs.indexOf(entering);
    }

    function setImage(i, dir, animate) {
      const l = LOTS[i];
      finishSwap();
      const next = imgs[1 - cur];
      const token = (pending = {});
      next.sizes = SIZES;
      next.srcset = vSet(l);
      next.src = vSrc(l, 1000);
      next.alt = `${l.year} ${l.name}, three-quarter view in a dark studio`;
      const go = () => {
        if (pending !== token) return;
        if (!animate || reduced) {
          imgs[cur].classList.remove("is-current");
          next.classList.add("is-current");
          cur = 1 - cur;
          return;
        }
        next.classList.toggle("is-back", dir < 0);
        next.classList.add("is-entering");
        media.classList.remove("is-sweeping"); void media.offsetWidth; media.classList.add("is-sweeping");
        if (now() - lastSweep > 450) { Sound.sweep(); lastSweep = now(); }
        next.addEventListener("animationend", function done() { next.removeEventListener("animationend", done); if (pending === token) finishSwap(); });
      };
      (next.decode ? next.decode() : Promise.resolve()).then(go, go);
      // warm the neighbours
      [i - 1, i + 1].forEach((k) => { if (LOTS[k]) { const im = new Image(); im.sizes = SIZES; im.srcset = vSet(LOTS[k]); } });
    }

    function show(i, dir, opts = {}) {
      if (i === shown) return;
      const animate = shown !== -1;
      shown = i;
      setInfo(i, animate);
      clearTimeout(imgTimer);
      if (opts.defer) imgTimer = setTimeout(() => setImage(i, dir, true), 110);
      else setImage(i, dir, animate);
    }

    /* ---- dial physics ---- */
    let gap = 12, spacing = 120, width = 0;
    let pos = 0, vel = 0, target = 0, dragging = false, running = false, lastT = 0, lastMinor = 0;
    let startX = 0, startPos = 0, samples = [], moved = false;

    function build() {
      gap = parseFloat(getComputedStyle(dial).getPropertyValue("--gap")) || 12;
      spacing = gap * K;
      width = dial.clientWidth;
      track.textContent = "";
      majors.length = 0;
      const total = (N - 1) * K;
      const frag = document.createDocumentFragment();
      for (let t = -K * 3; t <= total + K * 3; t++) {
        const el = document.createElement("span");
        const major = t >= 0 && t <= total && t % K === 0;
        el.className = "tick" + (major ? " tick--major" : "");
        el.style.left = t * gap + "px";
        if (major) {
          const idx = t / K;
          el.innerHTML = `<span class="tick__year">${LOTS[idx].year}</span><span class="tick__no">${pad(idx + 1)}</span>`;
          majors[idx] = el;
        } else if (t % 5 === 0) el.style.height = "18px";
        frag.appendChild(el);
      }
      [["Automobiles", 0], ["Motorcycles", firstMoto]].forEach(([txt, i]) => {
        const g = document.createElement("span");
        g.className = "dial__group"; g.textContent = txt; g.style.left = i * spacing + "px";
        frag.appendChild(g);
      });
      track.appendChild(frag);
      if (shown >= 0) majors[shown].classList.add("is-active");
      render();
    }

    function render() {
      track.style.transform = `translate3d(${(width / 2 - pos * spacing).toFixed(2)}px, 0, 0)`;
      const m = Math.round(pos * K);
      if (m !== lastMinor) {
        if (m % K !== 0) Sound.tick(0.45);
        lastMinor = m;
      }
      const li = clamp(Math.round(pos), 0, N - 1);
      if (li !== shown) {
        const dir = li > shown ? 1 : -1;
        Sound.detent();
        Haptics.pulse(6);
        show(li, dir, { defer: dragging || Math.abs(target - pos) > 1.5 });
      }
    }

    function step() {
      const t = now();
      let dt = clamp((t - lastT) / 1000, 0, 0.5);
      lastT = t;
      if (!dragging) {
        // a critically damped spring, integrated in small sub-steps so it keeps
        // real time even when the browser delivers few frames
        const k = 70, c = 2 * Math.sqrt(k) * 0.95;
        while (dt > 0) {
          const h = Math.min(dt, 1 / 120);
          vel += (k * (target - pos) - c * vel) * h;
          pos += vel * h;
          dt -= h;
        }
        if (Math.abs(target - pos) < 0.0006 && Math.abs(vel) < 0.003) {
          pos = target; vel = 0; running = false; render();
          return;
        }
      }
      render();
      requestAnimationFrame(step);
    }
    const kick = () => { if (!running) { running = true; lastT = now(); requestAnimationFrame(step); } };

    function go(i) {
      target = clamp(Math.round(i), 0, N - 1);
      if (reduced) { pos = target; render(); return; }
      kick();
    }

    dial.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      dragging = true; moved = false;
      startX = e.clientX; startPos = pos; vel = 0;
      samples = [{ x: e.clientX, t: e.timeStamp }];
      try { dial.setPointerCapture(e.pointerId); } catch (_) {}
      dial.classList.add("is-dragging");
      kick();
    });
    dial.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 3) moved = true;
      let p = startPos - dx / spacing;
      if (p < 0) p = p * 0.35;                       // rubber band at the ends
      if (p > N - 1) p = N - 1 + (p - (N - 1)) * 0.35;
      pos = p;
      samples.push({ x: e.clientX, t: e.timeStamp });
      if (samples.length > 6) samples.shift();
    });
    const release = (e) => {
      if (!dragging) return;
      dragging = false;
      dial.classList.remove("is-dragging");
      if (!moved && e && e.type === "pointerup") {
        const b = dial.getBoundingClientRect();
        go(pos + (e.clientX - (b.left + b.width / 2)) / spacing);
        return;
      }
      const a = samples[0], z = samples[samples.length - 1];
      const dt = Math.max(1, z.t - a.t) / 1000;
      const v = -((z.x - a.x) / spacing) / dt;          // lots per second
      vel = clamp(v, -40, 40);
      go(pos + vel * 0.2);
    };
    dial.addEventListener("pointerup", release);
    dial.addEventListener("pointercancel", release);

    // horizontal trackpad swipes turn the dial; vertical wheel keeps scrolling the page
    let wheelTimer = 0;
    dial.addEventListener("wheel", (e) => {
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (!d) return;
      e.preventDefault();
      dragging = true;
      pos = clamp(pos + d / (spacing * 1.1), -0.3, N - 0.7);
      kick();
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => { dragging = false; go(pos); }, 120);
    }, { passive: false });

    dial.addEventListener("keydown", (e) => {
      const map = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, PageDown: 5, PageUp: -5 };
      if (e.key in map) { e.preventDefault(); go(target + map[e.key]); }
      else if (e.key === "Home") { e.preventDefault(); go(0); }
      else if (e.key === "End") { e.preventDefault(); go(N - 1); }
    });

    $$("[data-step]", media).forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); Sound.press(); go(target + Number(b.dataset.step)); }));
    $$(".chip[data-jump]").forEach((c) => c.addEventListener("click", () => { Sound.press(); go(c.dataset.jump === "moto" ? firstMoto : 0); }));

    // swipe the stage image on touch
    let sx = 0, sy = 0;
    media.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    media.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) { media._swiped = true; go(target + (dx < 0 ? 1 : -1)); }
    });

    addEventListener("resize", () => { if (dial.clientWidth !== width) build(); });

    build();
    show(0, 1);

    return {
      go,
      get index() { return shown; },
      media,
    };
  })();

  /* =========================================================
     DIALOGS — dossier, index, menu
     ========================================================= */
  const openDialog = (dlg, e) => {
    const x = e && e.clientX ? e.clientX : innerWidth / 2;
    const y = e && e.clientY ? e.clientY : innerHeight / 2;
    dlg.style.setProperty("--ox", x + "px");
    dlg.style.setProperty("--oy", y + "px");
    dlg.showModal();
    root.classList.remove("has-cursor");     // dialogs sit in the top layer; use the native cursor there
    if (lenis) lenis.stop();
    Sound.sweep();
  };
  const closeDialog = (dlg, then) => {
    if (!dlg.open || dlg.classList.contains("is-closing")) return;
    dlg.classList.add("is-closing");
    setTimeout(() => {
      dlg.classList.remove("is-closing");
      dlg.close();
      if (then) then();
    }, reduced ? 0 : 620);
  };
  $$("dialog").forEach((dlg) => {
    dlg.addEventListener("cancel", (e) => { e.preventDefault(); closeDialog(dlg); });
    dlg.addEventListener("close", () => {
      if (fine && !reduced) root.classList.add("has-cursor");
      if (lenis) lenis.start();
    });
    $$("[data-close]", dlg).forEach((b) => b.addEventListener("click", () => { Sound.press(); closeDialog(dlg); }));
  });

  /* ---- dossier ---- */
  const Dossier = (() => {
    const dlg = $("#dossier");
    const d = (k) => $(`[data-d="${k}"]`, dlg);
    const scroller = $(".dossier__scroll", dlg);
    let i = 0;
    function fill(k, animate) {
      i = (k + N) % N;
      const l = LOTS[i];
      d("lot").textContent = pad(i + 1);
      d("year").textContent = l.year;
      d("name").textContent = l.name;
      d("line").textContent = l.line;
      d("story").textContent = l.story;
      d("specs").innerHTML =
        `<div><dt>Lot</dt><dd>${pad(i + 1)} · ${kindLabel(l)}</dd></div>` +
        `<div><dt>Year</dt><dd>${l.year}</dd></div>` +
        l.specs.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("");
      const img = d("img");
      img.sizes = "100vw"; img.srcset = vSet(l); img.src = vSrc(l, 1000);
      img.alt = `${l.year} ${l.name}, three-quarter view`;
      const det = d("detail");
      det.sizes = "(min-width: 1440px) 1300px, 92vw"; det.srcset = dSet(l); det.src = `assets/img/v/${l.id}-detail-900.webp`;
      det.alt = l.detail;
      d("detailcap").textContent = l.detail;
      scroller.scrollTop = 0;
      if (animate) { dlg.classList.remove("is-swapping"); void dlg.offsetWidth; dlg.classList.add("is-swapping"); }
    }
    $$("[data-dstep]", dlg).forEach((b) => b.addEventListener("click", () => {
      Sound.detent();
      fill(i + Number(b.dataset.dstep), true);
      Collection.go(i);
    }));
    dlg.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { fill(i + 1, true); Collection.go(i); Sound.detent(); }
      if (e.key === "ArrowLeft") { fill(i - 1, true); Collection.go(i); Sound.detent(); }
    });
    $("#dossier-request").addEventListener("click", () => {
      Sound.press();
      Form.select(LOTS[i].id);
      closeDialog(dlg, () => { scrollToEl($("#viewing")); setTimeout(() => $("#f-name").focus({ preventScroll: true }), 1400); });
    });
    return { open(k, e) { fill(k, false); openDialog(dlg, e); } };
  })();

  $("#dossier-open").addEventListener("click", (e) => { Sound.press(); Dossier.open(Collection.index, e); });
  Collection.media.addEventListener("click", (e) => {
    if (e.target.closest("button")) return;
    if (Collection.media._swiped) { Collection.media._swiped = false; return; }
    Dossier.open(Collection.index, e);
  });

  /* ---- index ---- */
  (() => {
    const dlg = $("#index");
    const list = $("#index-list");
    const peek = $(".index__peek", dlg);
    const peekImg = $("img", peek);
    list.innerHTML = LOTS.map((l, i) =>
      `<li><button type="button" data-i="${i}"><span class="mono">${pad(i + 1)}</span><span class="mono index__year">${l.year}</span><span class="index__name">${l.name}</span><span class="mono index__kind faint">${kindLabel(l)}</span></button></li>`
    ).join("");
    list.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-i]");
      if (!b) return;
      Sound.press();
      closeDialog(dlg, () => { scrollToEl($("#collection"), -10); Collection.go(Number(b.dataset.i)); });
    });
    if (fine) {
      list.addEventListener("pointermove", (e) => {
        const b = e.target.closest("button[data-i]");
        if (!b) { peek.classList.remove("is-on"); return; }
        const l = LOTS[Number(b.dataset.i)];
        const src = vSrc(l, 1000);
        if (peekImg.getAttribute("src") !== src) peekImg.src = src;
        peek.style.transform = `translate(${e.clientX + 28}px, ${e.clientY - 100}px)`;
        peek.classList.add("is-on");
      });
      list.addEventListener("pointerleave", () => peek.classList.remove("is-on"));
    }
    $("#index-open").addEventListener("click", (e) => { Sound.press(); openDialog(dlg, e); });
  })();

  /* ---- menu ---- */
  (() => {
    const dlg = $("#menu");
    const btn = $("#menu-open");
    btn.addEventListener("click", (e) => { Sound.press(); btn.setAttribute("aria-expanded", "true"); openDialog(dlg, e); });
    dlg.addEventListener("close", () => btn.setAttribute("aria-expanded", "false"));
    $$("a", dlg).forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault();
      const t = $(a.getAttribute("href"));
      closeDialog(dlg, () => scrollToEl(t));
    }));
  })();

  /* ---- in-page anchors ---- */
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.closest("dialog")) return;
    const id = a.getAttribute("href");
    if (id === "#" || id.length < 2) return;
    const t = $(id);
    if (!t) return;
    e.preventDefault();
    if (a.hasAttribute("data-request")) Form.select(LOTS[Collection.index].id);
    scrollToEl(t);
  });

  /* =========================================================
     RITUAL — the frame follows the act you are reading
     ========================================================= */
  (() => {
    const acts = $$(".act");
    const frames = $$(".ritual__frame img");
    const bar = $(".ritual__progress i");
    let on = -1;
    const set = (i) => {
      if (i === on) return;
      on = i;
      acts.forEach((a, k) => a.classList.toggle("is-on", k === i));
      frames.forEach((f, k) => f.classList.toggle("is-on", k === i));
      if (bar) bar.style.width = ((i + 1) / acts.length) * 100 + "%";
    };
    set(0);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) set(Number(e.target.dataset.act)); });
    }, { rootMargin: "-45% 0px -45% 0px" });
    acts.forEach((a) => io.observe(a));
  })();

  /* =========================================================
     ATELIER — plates catch the light as they pass
     ========================================================= */
  (() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle("is-lit", e.isIntersecting));
    }, { rootMargin: "-30% 0px -30% 0px" });
    $$("[data-plate]").forEach((p) => {
      io.observe(p);
      if (fine) p.addEventListener("pointermove", (e) => {
        const b = p.getBoundingClientRect();
        p.style.setProperty("--mx", e.clientX - b.left + "px");
        p.style.setProperty("--my", e.clientY - b.top + "px");
      });
    });
  })();

  /* footer wordmark catches the light when it arrives */
  (() => {
    const mark = $(".footer__mark");
    new IntersectionObserver(([e]) => mark.classList.toggle("is-lit", e.isIntersecting), { threshold: 0.6 }).observe(mark);
    const roman = (n) => [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]
      .reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, "");
    $("[data-year]").textContent = roman(new Date().getFullYear());
  })();

  /* =========================================================
     FORM — hold to seal
     ========================================================= */
  const Form = (() => {
    const form = $("#viewing-form");
    const sealed = $("#sealed");
    const sel = $("#f-lot");
    const date = $("#f-date");
    LOTS.forEach((l, i) => {
      const o = document.createElement("option");
      o.value = l.id; o.textContent = `Lot ${pad(i + 1)} · ${l.year} ${l.name}`;
      sel.appendChild(o);
    });
    const t = new Date();
    date.min = `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;

    const rules = [
      ["#f-name", (v) => v.trim().length >= 2, "Please tell us your name."],
      ["#f-contact", (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || /^[+()\d][\d\s().-]{6,}$/.test(v.trim()), "An email address or a telephone number, please."],
    ];
    const check = (sel, ok, msg, show) => {
      const input = $(sel);
      const field = input.closest(".field");
      const err = $(sel + "-err");
      const valid = ok(input.value);
      if (show || valid) {
        field.classList.toggle("is-invalid", !valid);
        input.setAttribute("aria-invalid", String(!valid));
        err.textContent = valid ? "" : msg;
        if (!valid) input.setAttribute("aria-describedby", err.id); else input.removeAttribute("aria-describedby");
      }
      return valid ? null : input;
    };
    const validate = () => {
      let first = null;
      rules.forEach(([s, ok, msg]) => { const bad = check(s, ok, msg, true); if (bad && !first) first = bad; });
      if (first) first.focus();
      return !first;
    };
    rules.forEach(([s, ok, msg]) => $(s).addEventListener("input", () => { if ($(s).closest(".field").classList.contains("is-invalid")) check(s, ok, msg, false); }));
    form.addEventListener("submit", (e) => e.preventDefault());

    const seal = Hold($("#seal"), {
      duration: 1150,
      validate,
      onComplete: () => {
        const data = Object.fromEntries(new FormData(form).entries());
        const endpoint = form.dataset.endpoint;
        if (endpoint) {
          fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).catch(() => {});
        }
        setTimeout(() => {
          form.hidden = true;
          sealed.hidden = false;
          sealed.focus({ preventScroll: true });
        }, reduced ? 0 : 420);
      },
    });
    $("#sealed-again").addEventListener("click", () => {
      form.reset();
      seal.reset();
      sealed.hidden = true;
      form.hidden = false;
      $("#f-name").focus();
    });
    return { select(id) { sel.value = id; } };
  })();

  /* =========================================================
     NAV — hides on the way down, returns on the way up
     ========================================================= */
  const Nav = (() => {
    let lastY = scrollY;
    const links = $$(".nav__links a[href^='#']");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.classList.toggle("is-current", a.getAttribute("href") === "#" + e.target.id));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["collection", "atelier", "ritual", "viewing"].forEach((id) => io.observe($("#" + id)));
    return {
      frame() {
        const y = scrollY;
        if (Math.abs(y - lastY) < 3) return;
        nav.classList.toggle("is-solid", y > 40);
        nav.classList.toggle("is-hidden", y > lastY && y > innerHeight * 0.6);
        lastY = y;
      },
    };
  })();

  /* =========================================================
     ROAD — slow zoom as it passes
     ========================================================= */
  const Road = (() => {
    const road = $("#road");
    return {
      frame() {
        if (reduced) return;
        const b = road.getBoundingClientRect();
        if (b.bottom < 0 || b.top > innerHeight) return;
        const p = clamp((innerHeight - b.top) / (innerHeight + b.height), 0, 1);
        road.style.setProperty("--zoom", (1.18 - p * 0.18).toFixed(4));
      },
    };
  })();

  /* =========================================================
     ONE LOOP TO RULE THEM
     ========================================================= */
  function loop() {
    const t = now();
    if (lenis) lenis.raf(t);
    Hero.frame(t);
    Cursor.frame();
    Manifesto.frame();
    Nav.frame();
    Road.frame();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
