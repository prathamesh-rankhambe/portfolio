/* Sound for the portfolio.
   One toggle, one royalty-free music bed served from this site, and synthesised
   cues. Nothing is streamed from a third party and no track is downloaded at
   runtime. Music plays only after a gesture, starts at zero and fades up. */
(function () {
  if (document.querySelector('.snd')) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- the control ---------- */
  var st = document.createElement('style');
  st.textContent = [
    ".snd.snd-fixed{position:fixed;left:18px;bottom:18px;z-index:61;display:inline-flex;align-items:center;justify-content:center;width:46px;height:46px;padding:0;border:1px solid color-mix(in srgb,var(--ink) 16%,transparent);border-radius:50%;background:var(--bg-card);color:var(--ink-3);cursor:pointer;opacity:.9;box-shadow:0 10px 26px -14px rgba(0,0,0,.7);transition:border-color .3s ease,color .3s ease,opacity .3s ease,transform .2s ease;}",
    ".snd.snd-fixed:hover{opacity:1;border-color:color-mix(in srgb,var(--accent) 55%,transparent);color:var(--ink);}",
    ".snd.snd-fixed:active{transform:scale(.94);}",
    ".snd.snd-fixed.is-idle{opacity:.25;}",
    ".snd-bars{display:inline-flex;align-items:flex-end;gap:2.5px;height:13px;}",
    ".snd-bars i{display:block;width:2.5px;height:5px;background:currentColor;border-radius:1px;}",
    ".snd-bars i:nth-child(2){height:12px;}.snd-bars i:nth-child(3){height:8px;}",
    ".snd.is-on{color:var(--accent);opacity:1;}",
    ".snd.is-on .snd-bars i{animation:sndbar 1.1s ease-in-out infinite;}",
    ".snd.is-on .snd-bars i:nth-child(2){animation-delay:.15s;}",
    ".snd.is-on .snd-bars i:nth-child(3){animation-delay:.3s;}",
    "@keyframes sndbar{0%,100%{transform:scaleY(.45);}50%{transform:scaleY(1);}}",
    ".snd-hint{position:fixed;left:74px;bottom:26px;z-index:61;padding:8px 12px;border:1px solid color-mix(in srgb,var(--ink) 14%,transparent);border-radius:999px;background:var(--bg-card);color:var(--ink-2);font:500 11px/1 'Inter',sans-serif;letter-spacing:.02em;opacity:0;transform:translateY(6px);transition:opacity .4s ease,transform .4s ease;pointer-events:none;box-shadow:0 10px 26px -16px rgba(0,0,0,.8);}",
    ".snd-hint.show{opacity:1;transform:none;}",
    "@media (min-width:900px){.snd.snd-fixed{left:clamp(24px,2.4vw,40px);bottom:clamp(40px,5vh,64px);}.snd-hint{left:calc(clamp(24px,2.4vw,40px) + 56px);bottom:calc(clamp(40px,5vh,64px) + 8px);}}",
    "@media (max-width:560px){.snd.snd-fixed{width:46px;height:46px;left:14px;bottom:14px;}.snd-hint{left:70px;bottom:22px;}}",
    "@media (prefers-reduced-motion: reduce){.snd.is-on .snd-bars i{animation:none;}}"
  ].join('\n');
  document.head.appendChild(st);

  var btn = document.createElement('button');
  btn.className = 'snd snd-fixed';
  btn.type = 'button';
  btn.setAttribute('aria-pressed', 'false');
  btn.innerHTML = '<span class="snd-bars" aria-hidden="true"><i></i><i></i><i></i></span>';
  btn.title = 'Sound off';
  btn.setAttribute('aria-label', 'Sound off, click for sound');

  /* No control on the page any more. He does not want a sound switch to find:
     the one sound the site makes is the intro's own cue, and it is fired by his
     first touch rather than by a button. The button and its hint stay in memory
     so the state code below has something to hold, but neither is ever put on
     the page, so nothing can be clicked and nothing can cover a word. */
  var hint = document.createElement('span');
  hint.className = 'snd-hint';
  hint.textContent = 'Tap for sound';

  /* ---------- state ---------- */
  var ctx = null, master = null, comp = null, pad = null;
  var on = false, lastScroll = 0, hintSeen = false;
  var audio = null, musicReady = false, musicFailed = false, musicFade = null;

  var MUSIC_SRC = 'assets/ambience.mp3';
  var MUSIC_VOL = 0.42;   /* where the bed settles: audible, never in the way */
  var MUSIC_DUCK = 0.12;  /* while the sting plays */
  var MASTER_ON = 0.9;    /* the whole synth chain sits under this */

  /* ---------- haptics ---------- */
  function tapHaptic(ms) {
    try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {}
  }

  /* ---------- synth chain ---------- */
  function buildCtx() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try { ctx = new AC(); } catch (e) { return false; }
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 16; comp.ratio.value = 3;
    comp.attack.value = 0.008; comp.release.value = 0.22;
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(comp);
    comp.connect(ctx.destination);
    return true;
  }

  /* if the music file cannot be fetched, a synthesised pad keeps the toggle honest */
  function buildPad() {
    if (!ctx || pad) return;
    pad = ctx.createGain();
    pad.gain.value = 0.0001;
    pad.connect(master);
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 900;
    lp.connect(pad);
    [110, 164.81, 220].forEach(function (f, i) {
      var o = ctx.createOscillator();
      o.type = 'sine'; o.frequency.value = f;
      var g = ctx.createGain();
      g.gain.value = [0.30, 0.20, 0.10][i];
      o.connect(g); g.connect(lp); o.start();
    });
    var lfo = ctx.createOscillator();
    lfo.frequency.value = 0.06;
    var lg = ctx.createGain();
    lg.gain.value = 0.09;
    lfo.connect(lg); lg.connect(pad.gain); lfo.start();
  }

  function fadePad(to, seconds) {
    if (!pad || !ctx) return;
    var t = ctx.currentTime;
    pad.gain.cancelScheduledValues(t);
    pad.gain.setValueAtTime(Math.max(pad.gain.value, 0.0001), t);
    pad.gain.linearRampToValueAtTime(to, t + seconds);
  }

  /* ---------- the music bed ---------- */
  function ensureAudio() {
    if (audio || musicFailed) return audio;
    try {
      audio = new Audio();
      audio.src = MUSIC_SRC;
      audio.loop = true;
      audio.preload = 'none';
      audio.volume = 0;
      audio.addEventListener('error', function () {
        musicFailed = true;
        if (on) buildPad();
        if (on) fadePad(0.55, 1.6);
      });
      audio.addEventListener('canplay', function () { musicReady = true; });
    } catch (e) { musicFailed = true; }
    return audio;
  }

  function fadeMusic(to, ms) {
    if (!audio) return;
    if (musicFade) { window.clearInterval(musicFade); musicFade = null; }
    var from = audio.volume, t0 = Date.now();
    if (!ms) { audio.volume = to; return; }
    musicFade = window.setInterval(function () {
      var p = Math.min(1, (Date.now() - t0) / ms);
      var v = from + (to - from) * p;
      try { audio.volume = Math.max(0, Math.min(1, v)); } catch (e) {}
      if (p >= 1) { window.clearInterval(musicFade); musicFade = null; }
    }, 40);
  }

  function startMusic() {
    var a = ensureAudio();
    if (!a || musicFailed) { buildPad(); fadePad(0.55, 1.6); return; }
    var p;
    try { p = a.play(); } catch (e) { p = null; }
    if (p && p.catch) p.catch(function (err) {
      /* a browser that wants a gesture first is not a broken file: leave the bed
         armed and let the next touch start it */
      if (err && /NotAllowed|gesture|interact/i.test((err.name || '') + ' ' + (err.message || ''))) return;
      musicFailed = true; buildPad(); fadePad(0.55, 1.6);
    });
    fadeMusic(MUSIC_VOL, 2400);
  }

  function stopMusic() {
    if (!audio) return;
    fadeMusic(0, 500);
    window.setTimeout(function () { try { if (audio && audio.volume < 0.01) audio.pause(); } catch (e) {} }, 560);
  }

  /* ---------- cues ---------- */
  function tone(freq, dur, vol, type, delay) {
    if (!ctx || !on) return;
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    g.gain.value = 0.0001;
    o.connect(g); g.connect(master);
    var t = ctx.currentTime + (delay || 0);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.start(t); o.stop(t + dur + 0.04);
  }

  /* the intro's own notes: they go straight to the output, so the bed's mute
     cannot silence them and they never touch the bed's state */
  function toneOut(out, freq, dur, vol, type, delay) {
    if (!ctx || !out) return;
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    o.connect(g); g.connect(out);
    var t = ctx.currentTime + (delay || 0);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.start(t); o.stop(t + dur + 0.04);
  }

  /* a short press tick: quiet enough to hear forty times, distinct from the bed */
  function pressCue() { tone(1180, 0.05, 0.075, 'triangle'); }

  function confirmCue() {
    tone(659.25, 0.20, 0.16);
    tone(987.77, 0.34, 0.13, 'sine', 0.11);
  }

  /* ---------- toggle ---------- */
  function setOn(v, silent) {
    on = v;
    btn.setAttribute('aria-pressed', v ? 'true' : 'false');
    btn.title = v ? 'Sound on' : 'Sound off';
    btn.setAttribute('aria-label', v ? 'Sound on, click to mute' : 'Sound off, click for sound');
    btn.classList.toggle('is-on', v);
    hideHint();
    if (!silent) remember(v);
    if (v) {
      if (!ctx) buildCtx();
      if (ctx && ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
      if (master && ctx) {
        var t = ctx.currentTime;
        master.gain.cancelScheduledValues(t);
        master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), t);
        master.gain.linearRampToValueAtTime(MASTER_ON, t + 0.5);
      }
      startMusic();
      if (!silent) window.setTimeout(confirmCue, 90);
    } else {
      if (ctx && master) {
        var t2 = ctx.currentTime;
        master.gain.cancelScheduledValues(t2);
        master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), t2);
        master.gain.linearRampToValueAtTime(0, t2 + 0.4);
      }
      fadePad(0.0001, 0.4);
      stopMusic();
    }
  }

  function hideHint() { if (hint) hint.classList.remove('show'); }

  function remember(v) { try { sessionStorage.setItem('pr-sound', v ? '1' : '0'); } catch (e) {} }
  function remembered() { try { return sessionStorage.getItem('pr-sound') === '1'; } catch (e) { return false; } }
  /* the intro just finished: that intent has to survive the page it lands on,
     and it is used exactly once, so a refresh afterwards never brings the bed on */
  function introBedWanted() { try { return sessionStorage.getItem('pr-bed') === '1'; } catch (e) { return false; } }
  function clearIntroBed() { try { sessionStorage.removeItem('pr-bed'); } catch (e) {} }

  btn.addEventListener('click', function () { tapHaptic(10); setOn(!on); });

  /* Sound comes on only from the control itself, or from the intro on the first
     load of a session. A tap anywhere on the page never turns it on. What a
     deliberate choice does do is carry across the page change: if the bed was on
     when they left the last page, it is on again here, waiting for the one
     gesture a browser wants before it will play. */
  function restoreOn() {
    on = true;
    btn.setAttribute('aria-pressed', 'true');
    btn.title = 'Sound on';
    btn.setAttribute('aria-label', 'Sound on, click to mute');
    btn.classList.add('is-on');
    hideHint();
    if (!ctx) buildCtx();
    if (master && ctx) {
      try {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(MASTER_ON, ctx.currentTime);
      } catch (e) {}
    }
    var kick = function () {
      window.removeEventListener('pointerdown', kick, true);
      window.removeEventListener('keydown', kick);
      if (!on) return;
      if (ctx && ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
      startMusic();
    };
    window.addEventListener('pointerdown', kick, true);
    window.addEventListener('keydown', kick);
    startMusic();
  }

  /* while the page is moving the control steps back, so it never reads as
     sitting on top of the line you are reading */
  var idleTimer = 0, lastY = window.pageYOffset || 0;
  function markScrolling() {
    btn.classList.add('is-idle');
    window.clearTimeout(idleTimer);
    idleTimer = window.setTimeout(function () { btn.classList.remove('is-idle'); }, 700);
  }
  window.addEventListener('scroll', function () {
    var y = window.pageYOffset || 0;
    if (Math.abs(y - lastY) < 2) return;
    lastY = y;
    markScrolling();
  }, { passive: true });

  /* one quiet hint, once per session, so the control is findable on a phone */
  if (!reduce) {
    window.setTimeout(function () {
      if (on || hintSeen) return;
      hintSeen = true;
      /* no floating label any more: it landed on card copy on a phone. The
         control nudges itself instead, which can never cover a word. */
      btn.classList.add('is-nudge');
      window.setTimeout(function () { btn.classList.remove('is-nudge'); }, 6400);
    }, 3200);
  }

  /* press feedback: every button, link and card gets a tick and a light tap */
  document.addEventListener('pointerdown', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('a,button,[role="button"],.card,.slot,.chip') : null;
    if (!el) return;
    if (el === btn) return;
    /* the opening gate fires the intro's own pulse a moment later, on the same
       tap: a press tick here would land as a second one, so it is skipped */
    if (el.classList && el.classList.contains('gate')) return;
    tapHaptic(8);
    if (on && ctx) pressCue();
    /* a browser will not let audio restart on its own after a page change:
       the first touch on the new page brings the bed back if they turned it on */
    if (on && audio && !musicFailed && audio.paused) {
      try { var pr = audio.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
      fadeMusic(MUSIC_VOL, 1200);
    }
  }, true);

  /* scroll cue: one soft note every half second at most, never a drum roll */
  window.addEventListener('scroll', function () {
    if (!on || !ctx) return;
    var now = Date.now();
    if (now - lastScroll < 480) return;
    lastScroll = now;
    tone(392, 0.16, 0.035, 'sine');
  }, { passive: true });

  /* ---------- the intro's bed ----------
     The intro he liked was two sounds at once: the bed underneath and the cue on
     top. The bed was taken out when the sound switch went, which left the intro
     thinner than it was. It is back, and it is the intro's alone: it starts on
     the same tap that starts the cue - the one moment a browser lets a page make
     a sound - and it is stopped when the intro ends, so it never plays on behind
     the site. There is no control on the page, so a ceiling is set as well: if
     anything ever failed to stop it, the bed still stops itself. */
  var INTRO_BED_VOL = 0.30;    /* just under where the bed used to settle */
  var INTRO_BED_MAX = 9000;    /* a ceiling, not a plan: nothing outlives this */
  var introBedStop = 0, introBedCeiling = 0;

  function startIntroBed() {
    window.clearTimeout(introBedCeiling);
    window.clearTimeout(introBedStop);
    var a = ensureAudio();
    var playing = false;
    if (a && !musicFailed) {
      try {
        a.currentTime = 0;
        a.volume = 0;
        var pr = a.play();
        if (pr && pr.catch) pr.catch(function () {
          /* the file would not start: the synthesised pad carries the bed */
          buildPad(); fadePad(0.5, 1.1);
        });
        fadeMusic(INTRO_BED_VOL, 1200);
        playing = true;
      } catch (e) { playing = false; }
    }
    if (!playing) { buildPad(); fadePad(0.5, 1.1); }
    try { document.documentElement.setAttribute('data-intro-bed', playing ? 'music' : 'pad'); } catch (e) {}
    introBedCeiling = window.setTimeout(stopIntroBed, INTRO_BED_MAX);
  }

  function stopIntroBed() {
    window.clearTimeout(introBedCeiling);
    window.clearTimeout(introBedStop);
    introBedCeiling = 0;
    if (audio) {
      fadeMusic(0, 600);
      introBedStop = window.setTimeout(function () {
        try { audio.pause(); audio.currentTime = 0; } catch (e) {}
      }, 680);
    }
    fadePad(0.0001, 0.5);
  }

  /* the intro's bed does not survive the page: a navigation, a tab left behind
     or a call coming in all take it down with the page */
  window.addEventListener('pagehide', stopIntroBed);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stopIntroBed();
  });

  /* ---------- the opening sting ---------- */
  window.PRStingSound = function () {
    tapHaptic(18);
    /* the bed comes up under the cue, on this same gesture */
    startIntroBed();
    /* The cue is fired by the visitor's first touch, which is the one moment a
       browser lets a page make a sound. Build the context there if the bed never
       built one, and wake it if it was made asleep; the cue has its own output,
       so it is audible whether the bed was ever on or not. */
    if (!ctx) { try { buildCtx(); } catch (e) {} }
    if (!ctx) return;
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
    /* its own output, not the bed's master: audible whether the bed is on or off */
    var out = ctx.createGain();
    out.gain.value = 0.9;
    out.connect(ctx.destination);
    try { document.documentElement.setAttribute('data-sting-sound', (on ? 'bed-on' : 'bed-off') + ':' + ctx.state); } catch (e) {}
    var t = ctx.currentTime;
    /* 1. a low swell rising out of nothing: the mark coming from far away */
    var o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = 'sine';
    o.frequency.setValueAtTime(58, t);
    o.frequency.linearRampToValueAtTime(104, t + 1.25);
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(320, t); lp.frequency.linearRampToValueAtTime(1400, t + 1.25);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.9);
    g.gain.linearRampToValueAtTime(0.30, t + 1.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.9);
    o.connect(lp); lp.connect(g); g.connect(out); o.start(t); o.stop(t + 2.0);
    /* 2. the landing: three notes that arrive together and hold */
    window.setTimeout(function () { toneOut(out, 392, 1.1, 0.17); }, 1240);
    window.setTimeout(function () { toneOut(out, 587.33, 1.0, 0.13); }, 1270);
    window.setTimeout(function () { toneOut(out, 783.99, 0.9, 0.09); }, 1300);
    /* 3. one soft breath under the hold, so the last beat is not dead air */
    window.setTimeout(function () { toneOut(out, 196, 1.2, 0.06); }, 2000);
  };

  /* let a page say "sound is on" without touching the audio */
  window.PRSoundOn = function () { return on; };
  /* The intro is over, so the bed goes with it. Nothing here starts music behind
     the site: the bed exists for the length of the intro and no longer, and a
     page change takes it down as well. */
  window.PRStingDone = function () { stopIntroBed(); };
})();
