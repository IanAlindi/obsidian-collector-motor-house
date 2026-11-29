/*
  OBSIDIAN — sound & touch.
  Every sound is synthesised with the Web Audio API; there are no audio files.
  Audio starts only after the visitor's first press (browser autoplay rules),
  stays quiet, and can be switched off; the choice is remembered.
*/
(function () {
  "use strict";

  var KEY = "obsidian:sound";
  var stored = null;
  try { stored = localStorage.getItem(KEY); } catch (e) {}
  var enabled = stored === null ? true : stored === "on";

  var ctx = null, master = null, noise = null;
  var lastTick = 0;
  var hum = null;
  var listeners = [];

  function init() {
    if (ctx) return true;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 4;
    master = ctx.createGain();
    master.gain.value = enabled ? 0.55 : 0;
    master.connect(comp); comp.connect(ctx.destination);
    // one second of white noise, reused by every percussive sound
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    var d = noise.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return true;
  }

  function unlock() {
    if (!init()) return;
    if (ctx.state === "suspended") ctx.resume();
  }

  function ready() { return enabled && ctx && ctx.state === "running"; }

  function env(gainNode, t, peak, attack, decay) {
    var g = gainNode.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(0.0001, t);
    g.exponentialRampToValueAtTime(peak, t + attack);
    g.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }

  function noiseHit(t, freq, q, peak, decay, type) {
    var src = ctx.createBufferSource(); src.buffer = noise;
    src.playbackRate.value = 0.8 + Math.random() * 0.4;
    var f = ctx.createBiquadFilter(); f.type = type || "bandpass";
    f.frequency.value = freq; f.Q.value = q;
    var g = ctx.createGain();
    src.connect(f); f.connect(g); g.connect(master);
    env(g, t, peak, 0.001, decay);
    src.start(t, Math.random() * 0.5); src.stop(t + decay + 0.05);
  }

  function tone(t, type, f0, f1, peak, decay) {
    var o = ctx.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + decay);
    var g = ctx.createGain();
    o.connect(g); g.connect(master);
    env(g, t, peak, 0.002, decay);
    o.start(t); o.stop(t + decay + 0.05);
  }

  var Sound = {
    get enabled() { return enabled; },

    unlock: unlock,

    set: function (on) {
      enabled = !!on;
      try { localStorage.setItem(KEY, enabled ? "on" : "off"); } catch (e) {}
      if (enabled) unlock();
      if (master) master.gain.setTargetAtTime(enabled ? 0.55 : 0, ctx.currentTime, 0.05);
      if (!enabled) { Sound.humStop(); Music.pause(); }
      notify();
    },

    toggle: function () { Sound.set(!enabled); },

    onChange: function (fn) { listeners.push(fn); },

    /* a watch-crown tick: tiny, bright, dry */
    tick: function (strength) {
      if (!ready()) return;
      var now = ctx.currentTime;
      if (now - lastTick < 0.018) return;        // never a buzz, always distinct
      lastTick = now;
      var s = strength == null ? 1 : strength;
      noiseHit(now, 4200 + Math.random() * 600, 6, 0.16 * s, 0.014);
      tone(now, "sine", 2600, 0, 0.025 * s, 0.01);
    },

    /* the detent: a firm click with a little body behind it */
    detent: function () {
      if (!ready()) return;
      var now = ctx.currentTime;
      noiseHit(now, 1900, 2.2, 0.42, 0.03);
      noiseHit(now + 0.012, 3200, 5, 0.18, 0.02);
      tone(now, "sine", 160, 90, 0.32, 0.08);
    },

    /* a soft press, for buttons */
    press: function () {
      if (!ready()) return;
      var now = ctx.currentTime;
      noiseHit(now, 1200, 1.4, 0.18, 0.025);
      tone(now, "sine", 220, 140, 0.12, 0.05);
    },

    /* a deep, satisfying close */
    thunk: function () {
      if (!ready()) return;
      var now = ctx.currentTime;
      tone(now, "sine", 78, 40, 0.9, 0.55);
      noiseHit(now, 380, 0.8, 0.35, 0.12, "lowpass");
    },

    /* a light passing: filtered air that swells and fades */
    sweep: function () {
      if (!ready()) return;
      var now = ctx.currentTime;
      var src = ctx.createBufferSource(); src.buffer = noise; src.loop = true;
      var f = ctx.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 1.2;
      f.frequency.setValueAtTime(500, now);
      f.frequency.exponentialRampToValueAtTime(2600, now + 0.55);
      f.frequency.exponentialRampToValueAtTime(900, now + 1.0);
      var g = ctx.createGain(); g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.07, now + 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);
      src.connect(f); f.connect(g); g.connect(master);
      src.start(now); src.stop(now + 1.1);
    },

    /* the engine: a low, rising idle while a hold control fills */
    humStart: function () {
      if (!ready() || hum) return;
      var now = ctx.currentTime;
      var g = ctx.createGain(); g.gain.value = 0.0001;
      var f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 140; f.Q.value = 5;
      var a = ctx.createOscillator(); a.type = "sawtooth"; a.frequency.value = 36;
      var b = ctx.createOscillator(); b.type = "sawtooth"; b.frequency.value = 36.7;
      var sub = ctx.createOscillator(); sub.type = "sine"; sub.frequency.value = 36;
      a.connect(f); b.connect(f); sub.connect(g); f.connect(g); g.connect(master);
      a.start(now); b.start(now); sub.start(now);
      g.gain.exponentialRampToValueAtTime(0.16, now + 0.25);
      hum = { g: g, f: f, a: a, b: b, sub: sub };
    },

    humUpdate: function (p) {
      if (!hum || !ctx) return;
      var t = ctx.currentTime;
      var base = 36 + p * 34;
      hum.a.frequency.setTargetAtTime(base, t, 0.05);
      hum.b.frequency.setTargetAtTime(base * 1.02, t, 0.05);
      hum.sub.frequency.setTargetAtTime(base, t, 0.05);
      hum.f.frequency.setTargetAtTime(140 + p * 1100, t, 0.06);
      hum.g.gain.setTargetAtTime(0.14 + p * 0.22, t, 0.06);
    },

    /* caught = true when the hold completed: the engine catches, revs and settles */
    humStop: function (caught) {
      if (!hum || !ctx) return;
      var h = hum; hum = null;
      var t = ctx.currentTime;
      if (caught) {
        h.a.frequency.setTargetAtTime(96, t, 0.03);
        h.b.frequency.setTargetAtTime(98, t, 0.03);
        h.f.frequency.setTargetAtTime(2200, t, 0.03);
        h.g.gain.setTargetAtTime(0.42, t, 0.03);
        h.a.frequency.setTargetAtTime(44, t + 0.18, 0.35);
        h.b.frequency.setTargetAtTime(44.8, t + 0.18, 0.35);
        h.f.frequency.setTargetAtTime(220, t + 0.18, 0.4);
        h.g.gain.setTargetAtTime(0.0001, t + 0.5, 0.45);
        [h.a, h.b, h.sub].forEach(function (o) { o.stop(t + 2.6); });
      } else {
        h.g.gain.setTargetAtTime(0.0001, t, 0.08);
        [h.a, h.b, h.sub].forEach(function (o) { o.stop(t + 0.6); });
      }
    }
  };

  function notify() { listeners.forEach(function (fn) { fn(enabled); }); }

  /* =========================================================
     MUSIC — a gramophone in the next room.
     The recording is decoded once and looped sample-accurately (no gap),
     fades in slowly, passes through a gentle old-record tone, carries a
     whisper of surface crackle, and pauses when the tab is hidden.
     ========================================================= */
  var MUSIC_URL = "assets/audio/nocturne.mp3";
  var MUSIC_LEVEL = 0.62;
  var Music = (function () {
    var buffer = null, fetching = null, el = null;
    var bus = null, src = null, crackle = null, gainNode = null;
    var offset = 0, t0 = 0, resumeOnShow = false;
    var api = { playing: false, started: false, startedAt: 0 };

    function decode(buf) {
      var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      if (!OAC) return Promise.reject(new Error("no decoder"));
      var oc = new OAC(2, 44100, 44100);
      return new Promise(function (res, rej) { oc.decodeAudioData(buf, res, rej); });
    }

    api.prefetch = function () {
      if (!fetching) {
        fetching = fetch(MUSIC_URL)
          .then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
          .then(decode)
          .then(function (b) { buffer = b; })
          .catch(function () { buffer = null; });
      }
      return fetching;
    };

    function makeCrackle() {
      // three seconds of shellac surface: a soft hiss with sparse, tiny clicks
      var len = ctx.sampleRate * 3, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < len; i++) {
        var v = (Math.random() * 2 - 1) * 0.012;
        if (Math.random() < 0.00045) v += (Math.random() * 2 - 1) * (0.25 + Math.random() * 0.5);
        d[i] = v;
      }
      var s = ctx.createBufferSource(); s.buffer = b; s.loop = true;
      var hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 1400;
      var g = ctx.createGain(); g.gain.value = 0.05;
      s.connect(hp); hp.connect(g); g.connect(bus);
      s.start();
      return s;
    }

    function startBuffer() {
      if (!bus) {
        bus = ctx.createGain(); bus.gain.value = 1;
        var tone = ctx.createBiquadFilter(); tone.type = "lowpass"; tone.frequency.value = 7800; tone.Q.value = 0.4;
        var warmth = ctx.createBiquadFilter(); warmth.type = "peaking"; warmth.frequency.value = 320; warmth.gain.value = 2; warmth.Q.value = 0.8;
        bus.connect(warmth); warmth.connect(tone); tone.connect(ctx.destination);
      }
      gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0.0001, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(MUSIC_LEVEL, ctx.currentTime + 4);
      gainNode.connect(bus);
      src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true;
      src.connect(gainNode);
      var at = offset % buffer.duration;
      src.start(0, at);
      t0 = ctx.currentTime - at;
      crackle = makeCrackle();
    }

    function startElement() {
      // fallback when decoding is unavailable: a plain looping element
      if (!el) { el = new Audio(MUSIC_URL); el.loop = true; el.preload = "auto"; }
      el.volume = 0;
      var p = el.play();
      if (p && p.catch) p.catch(function () { api.playing = false; notify(); });
      var v = 0, iv = setInterval(function () { v = Math.min(MUSIC_LEVEL, v + 0.02); el.volume = v; if (v >= MUSIC_LEVEL) clearInterval(iv); }, 120);
    }

    api.play = function () {
      if (!enabled || api.playing) return;
      unlock();
      api.playing = true;
      api.started = true;
      api.startedAt = performance.now();
      notify();
      var go = function () {
        if (!api.playing) return;
        if (buffer && ctx) startBuffer(); else startElement();
      };
      if (buffer) go(); else api.prefetch().then(go);
    };

    api.pause = function () {
      if (!api.playing) return;
      api.playing = false;
      if (src && ctx) {
        var t = ctx.currentTime, s = src, g = gainNode, c = crackle;
        offset = (t - t0) % buffer.duration;
        g.gain.cancelScheduledValues(t);
        g.gain.setValueAtTime(Math.max(g.gain.value, 0.0001), t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
        s.stop(t + 1.3); if (c) c.stop(t + 0.2);
        src = null; crackle = null;
      }
      if (el) el.pause();
      notify();
    };

    /* read-only status, handy when checking a deployment from the console */
    api.info = function () {
      return { context: ctx ? ctx.state : "none", decoded: !!buffer, seconds: buffer ? +buffer.duration.toFixed(2) : 0, mode: src ? "loop" : el ? "element" : "idle" };
    };

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { resumeOnShow = api.playing; api.pause(); }
      else if (resumeOnShow && enabled) { resumeOnShow = false; api.play(); }
    });

    return api;
  })();
  Sound.music = Music;

  /* touch feedback where the platform allows it (Android); silent elsewhere */
  var coarse = window.matchMedia && matchMedia("(pointer: coarse)").matches;
  var touched = false;   // browsers refuse vibration until the visitor has really touched the page
  ["pointerdown", "touchend"].forEach(function (ev) {
    window.addEventListener(ev, function (e) { if (e.isTrusted) touched = true; }, { capture: true, passive: true });
  });
  var Haptics = {
    pulse: function (pattern) {
      if (!enabled || !coarse || !touched || !navigator.vibrate) return;
      if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
      try { navigator.vibrate(pattern); } catch (e) {}
    }
  };

  window.ObsidianSound = Sound;
  window.ObsidianHaptics = Haptics;
})();
