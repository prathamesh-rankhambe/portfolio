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
  btn.setAttribute('aria-label', 'Sound off, click for music');

  /* The control is on the page again: one small round switch, bottom-left,
     which is the corner the nav, the reading edge and the assistant all leave
     alone. It shows its state - the bars light and turn accent when the music
     is on - and it mutes and unmutes the bed. The label that used to float
     beside it is still kept out of the page: it landed on card copy on a
     phone, and the switch is findable without it. */
  var hint = document.createElement('span');
  hint.className = 'snd-hint';
  hint.textContent = 'Tap for sound';
  document.body.appendChild(btn);

  /* ---------- state ---------- */
  var ctx = null, master = null, comp = null, pad = null;
  var on = false, lastScroll = 0, hintSeen = false;
  var audio = null, musicReady = false, musicFailed = false, musicFade = null;

  var MUSIC_SRC = 'assets/ambience.mp3';
  var MUSIC_VOL = 0.26;   /* the site's bed: low, under the content */
  var MUSIC_DUCK = 0.14;  /* while the intro's cue plays */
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
  function setOnUI(v) {
    btn.setAttribute('aria-pressed', v ? 'true' : 'false');
    btn.title = v ? 'Sound on' : 'Sound off';
    btn.setAttribute('aria-label', v ? 'Sound on, click to mute' : 'Sound off, click for music');
    btn.classList.toggle('is-on', v);
    hideHint();
  }

  function setOn(v, silent) {
    on = v;
    setOnUI(v);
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
      bedStart(null, MUSIC_VOL, 900);
      if (!silent) window.setTimeout(confirmCue, 90);
    } else {
      if (ctx && master) {
        var t2 = ctx.currentTime;
        master.gain.cancelScheduledValues(t2);
        master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), t2);
        master.gain.linearRampToValueAtTime(0, t2 + 0.4);
      }
      fadePad(0.0001, 0.4);
      bedPause();
    }
  }

  function hideHint() { if (hint) hint.classList.remove('show'); }

  function remember(v) { try { sessionStorage.setItem('pr-sound', v ? '1' : '0'); } catch (e) {} }
  function remembered() { try { return sessionStorage.getItem('pr-sound') === '1'; } catch (e) { return false; } }
  btn.addEventListener('click', function () { tapHaptic(10); setOn(!on); });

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
    if (on && !bedPlaying()) bedStart(null, MUSIC_VOL, 900);
  }, true);

  /* scroll cue: one soft note every half second at most, never a drum roll */
  window.addEventListener('scroll', function () {
    if (!on || !ctx) return;
    var now = Date.now();
    if (now - lastScroll < 480) return;
    lastScroll = now;
    tone(392, 0.16, 0.035, 'sine');
  }, { passive: true });

  /* ---------- the bed: the site's music ----------
     One track, served from this site, low under the pages. It comes in with the
     intro and then stays: ducked while the cue plays, so the two never fight,
     and back up to its own level the moment the intro is over.

     Carrying across a page change. A browser will not let a new page make a
     sound without a touch, so the bed remembers where it was and picks up from
     there - at once where the browser allows it, on the first touch where it
     does not. A navigation never restarts the track from the top.

     It has no ceiling now, because there is a control that stops it again, and
     it stops on its own when the tab is hidden. */
  var bedSaver = 0, bedStop = 0, bedKick = null;

  function userMuted() { try { return sessionStorage.getItem('pr-sound') === '0'; } catch (e) { return false; } }
  function bedPlaying() { return !!audio && !musicFailed && !audio.paused; }

  function savePos() {
    if (!audio) return;
    try { sessionStorage.setItem('pr-bed-pos', String(Math.floor(audio.currentTime || 0))); } catch (e) {}
  }
  function savedPos() {
    var v = 0;
    try { v = parseFloat(sessionStorage.getItem('pr-bed-pos') || '0'); } catch (e) { v = 0; }
    return isFinite(v) && v > 1 ? v : 0;
  }
  function startSaver() {
    if (bedSaver) return;
    bedSaver = window.setInterval(function () { if (bedPlaying()) savePos(); }, 1000);
  }
  function stopSaver() { window.clearInterval(bedSaver); bedSaver = 0; }

  /* the one place that starts the bed. pos = null keeps where it already is. */
  function bedStart(pos, vol, ms) {
    window.clearTimeout(bedStop);
    var a = ensureAudio();
    if (!a || musicFailed) { buildPad(); fadePad(0.5, 1.1); startSaver(); return; }
    try {
      if (pos !== null) seekTo(a, pos);
    } catch (e) {}
    var pr = null;
    try { pr = a.play(); } catch (e) { pr = null; }
    if (pr && pr.catch) pr.catch(function (err) {
      var blocked = err && /NotAllowed|gesture|interact/i.test((err.name || '') + ' ' + (err.message || ''));
      if (!blocked) { musicFailed = true; buildPad(); fadePad(0.5, 1.1); }
      /* not a broken file: this page wants a touch before it will make a sound */
      bedArm(vol, ms);
    });
    fadeMusic(vol, ms || 1000);
    startSaver();
  }

  /* the length is not known until the file's header arrives, so a stored
     position waits for it instead of being clamped to the end of the track */
  function seekTo(a, pos) {
    if (!pos) return;
    var apply = function () {
      var d = a.duration;
      try { a.currentTime = (isFinite(d) && d > 0 && pos >= d - 1) ? 0 : pos; } catch (e) {}
    };
    if (a.readyState >= 1 && isFinite(a.duration)) { apply(); return; }
    var once = function () { a.removeEventListener('loadedmetadata', once); apply(); };
    a.addEventListener('loadedmetadata', once);
    /* the element is built with preload none, so the header has to be asked for */
    try { if (a.readyState === 0) { a.preload = 'auto'; a.load(); } } catch (e) {}
  }

  /* one touch on this page is all a browser wants, and then the bed is free */
  function bedArm(vol, ms) {
    if (bedKick) return;
    bedKick = function () {
      window.removeEventListener('pointerdown', bedKick, true);
      window.removeEventListener('keydown', bedKick, true);
      window.removeEventListener('touchstart', bedKick, true);
      bedKick = null;
      if (!on) return;
      bedStart(null, vol, ms);
    };
    window.addEventListener('pointerdown', bedKick, true);
    window.addEventListener('keydown', bedKick, true);
    window.addEventListener('touchstart', bedKick, true);
  }

  function bedPause() {
    savePos();
    stopSaver();
    if (!audio) return;
    fadeMusic(0, 400);
    window.clearTimeout(bedStop);
    bedStop = window.setTimeout(function () { try { audio.pause(); } catch (e) {} }, 460);
  }

  /* the intro: bring the bed in under the cue, or duck a bed that is already on */
  function startIntroBed() {
    if (bedPlaying()) { fadeMusic(MUSIC_DUCK, 300); return; }
    bedStart(0, MUSIC_DUCK, 900);
  }

  /* the intro is over: the bed stays, at its own level, for the rest of the visit */
  function bedToSite() {
    if (userMuted()) return;
    on = true;
    remember(true);
    setOnUI(true);
    if (!ctx) { try { buildCtx(); } catch (e) {} }
    if (master && ctx) {
      try {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), ctx.currentTime);
        master.gain.linearRampToValueAtTime(MASTER_ON, ctx.currentTime + 0.5);
      } catch (e) {}
    }
    if (bedPlaying()) { fadeMusic(MUSIC_VOL, 1400); startSaver(); }
    else bedStart(null, MUSIC_VOL, 1400);
  }

  /* a page change, or a tab left behind: quiet, and remember where it was */
  window.addEventListener('pagehide', bedPause);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { bedPause(); return; }
    if (on && !bedPlaying()) bedStart(null, MUSIC_VOL, 800);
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
  /* The intro is over: the bed stops being the intro's and becomes the site's. */
  window.PRStingDone = function () { bedToSite(); };

  /* a page of this session that already has the music on picks it up where it
     was, without waiting for the intro and without starting over */
  if (remembered()) {
    on = true;
    setOnUI(true);
    bedStart(savedPos(), MUSIC_VOL, 900);
  }
})();
