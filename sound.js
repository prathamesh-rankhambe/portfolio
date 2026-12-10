/* Sound for the portfolio. One toggle, synthesised audio, nothing downloaded, no licence to clear. */
(function(){var s=document.createElement('style');s.textContent="\n.snd.snd-fixed{position:fixed;left:16px;bottom:16px;z-index:59;display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;padding:0;border:1px solid var(--line);border-radius:50%;background:var(--bg-card);color:var(--ink-4);cursor:pointer;opacity:.75;transition:border-color .3s ease,color .3s ease,opacity .3s ease;}\n.snd.snd-fixed:hover{opacity:1;border-color:color-mix(in srgb,var(--accent) 45%,var(--line));color:var(--ink);}\n.snd-bars{display:inline-flex;align-items:flex-end;gap:2px;height:10px;}\n.snd-bars i{display:block;width:2px;height:4px;background:currentColor;border-radius:1px;}\n.snd-bars i:nth-child(2){height:9px;}\n.snd-bars i:nth-child(3){height:6px;}\n.snd.is-on{color:var(--accent);opacity:.9;}\n.snd.is-on .snd-bars i{animation:sndbar 1.1s ease-in-out infinite;}\n.snd.is-on .snd-bars i:nth-child(2){animation-delay:.15s;}\n.snd.is-on .snd-bars i:nth-child(3){animation-delay:.3s;}\n@keyframes sndbar{0%,100%{transform:scaleY(.5);}50%{transform:scaleY(1);}}\n@media (max-width:560px){.snd.snd-fixed{width:30px;height:30px;left:12px;bottom:12px;}}\n";document.head.appendChild(s);})();
/* Sound for the portfolio: one toggle, synthesised, nothing downloaded. */
/* sound: synthesised ambience plus short scroll and load cues.
   Nothing is downloaded, so there is no third-party track or licence involved.
   One visible toggle in the nav controls all of it. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (document.querySelector('.snd')) return;
  var btn = document.createElement('button');
  btn.className = 'snd snd-fixed';
  btn.type = 'button';
  btn.setAttribute('aria-pressed', 'false');
  btn.innerHTML = '<span class="snd-bars" aria-hidden="true"><i></i><i></i><i></i></span>';
  btn.title = 'Sound off';
  btn.setAttribute('aria-label', 'Sound off');
  document.body.appendChild(btn);

  var ctx = null, master = null, started = false, on = false, lastScroll = 0;

  function build() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    var pad = ctx.createGain(); pad.gain.value = 0.5; pad.connect(master);
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.connect(pad);
    [110, 164.81].forEach(function (f, i) {
      var o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      var g = ctx.createGain(); g.gain.value = i ? 0.22 : 0.3; o.connect(g); g.connect(lp); o.start();
    });
    var lfo = ctx.createOscillator(); lfo.frequency.value = 0.05;
    var lg = ctx.createGain(); lg.gain.value = 0.12; lfo.connect(lg); lg.connect(pad.gain); lfo.start();
    return true;
  }

  function cue(freq, dur, vol) {
    if (!ctx || !on) return;
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.value = 0;
    o.connect(g); g.connect(master);
    var t = ctx.currentTime;
    g.gain.linearRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.start(t); o.stop(t + dur + 0.05);
  }

  function setOn(v) {
    on = v;
    btn.setAttribute('aria-pressed', v ? 'true' : 'false');
    btn.title = v ? 'Sound on' : 'Sound off';
    btn.setAttribute('aria-label', v ? 'Sound on, click to mute' : 'Sound off, click to unmute');
    btn.classList.toggle('is-on', v);
    if (v && !started) { if (!build()) return; started = true; }
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.linearRampToValueAtTime(v ? 0.16 : 0, ctx.currentTime + 0.6);
    if (v) window.setTimeout(function () { cue(523.25, 0.5, 0.05); window.setTimeout(function () { cue(783.99, 0.7, 0.04); }, 130); }, 60);
  }

  btn.addEventListener('click', function () { setOn(!on); });

  var armed = !reduce;
  function firstTouch() {
    if (!armed) return;
    armed = false;
    if (!on) setOn(true);
  }
  window.addEventListener('pointerdown', firstTouch, { once: true, passive: true });
  window.addEventListener('keydown', firstTouch, { once: true });

  window.addEventListener('scroll', function () {
    if (!on || !ctx) return;
    var now = Date.now();
    if (now - lastScroll < 420) return;
    lastScroll = now;
    cue(392, 0.14, 0.018);
  }, { passive: true });
  /* the opening sting: a low thump and two rising notes, synthesised here.
     Browsers block audio before the first gesture, so this stays quiet until
     the visitor has interacted with the site. */
  window.PRStingSound = function () {
    if (!ctx || !on) return;
    var t = ctx.currentTime;
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(96, t);
    o.frequency.exponentialRampToValueAtTime(48, t + .42);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.16, t + .03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + .55);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + .6);
    window.setTimeout(function () { cue(392, .45, .05); }, 120);
    window.setTimeout(function () { cue(587.33, .6, .045); }, 300);
    window.setTimeout(function () { cue(783.99, .8, .03); }, 480);
  };

})();
