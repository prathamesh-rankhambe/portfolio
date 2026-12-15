/* Prathamesh Rankhambe — portfolio motion layer.
   Everything here is written for this site. GSAP + ScrollTrigger + Lenis are
   loaded from CDN; if any of them fails the page still shows all its content. */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');

  var STATIC = /[?&]static\b/.test(location.search);
  var reduce = STATIC || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var yParam = /[?&]y=(\d+)/.exec(location.search);
  if (yParam) window.addEventListener('load', function () { window.scrollTo(0, parseInt(yParam[1], 10)); });
  var gsap = window.gsap, ST = window.ScrollTrigger, Lenis = window.Lenis;
  var canAnim = !!gsap && !reduce;

  /* The tap gate holds the page at its top, so Lenis has to know whether this
     page opens on the gate before it is created. Reading the same marks the gate
     reads keeps the two from disagreeing. */
  /* The first-visit tap gate is off in this build. A visitor lands on the hero
     and sees the work at once; nothing has to be tapped to get in. The sting is
     still there, and still carries navigation from one page to the next. */
  var GATE_ON_FIRST_VISIT = true;
  var gateWillShow = (function () {
    if (STATIC || !GATE_ON_FIRST_VISIT) return false;
    try {
      if (sessionStorage.getItem('pr-intro') === '1' || sessionStorage.getItem('pr-gate') === '1') return false;
    } catch (e) { return false; }
    if (root.classList.contains('pr-arrive') || root.classList.contains('pr-resolve') ||
        root.classList.contains('pr-cover-on')) return false;
    return !!document.getElementById('sting');
  })();

  /* ---------------- theme ---------------- */
  var themeBtn = document.getElementById('themeBtn');
  var themeTxt = document.getElementById('themeTxt');
  function applyTheme(t) {
    root.setAttribute('data-theme', t);
    var next = t === 'dark' ? 'light' : 'dark';
    /* the visible label is the action, not the current state */
    if (themeTxt) themeTxt.textContent = next === 'dark' ? 'Dark' : 'Light';
    if (themeBtn) themeBtn.setAttribute('aria-label', 'Theme: ' + t + '. Switch to ' + next + ' theme.');
    try { localStorage.setItem('pr-theme', t); } catch (e) {}
  }
  var saved = null;
  try { saved = localStorage.getItem('pr-theme'); } catch (e) {}
  applyTheme(saved === 'light' ? 'light' : 'dark');
  if (themeBtn) themeBtn.addEventListener('click', function () {
    applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  /* ---------------- nav state ---------------- */
  var nav = document.querySelector('.nav');
  function onScrollNav() {
    if (!nav) return;
    nav.classList.toggle('scrolled', window.scrollY > 24);
  }
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive: true });

  /* ---------------- mobile menu ---------------- */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var on = menu.classList.toggle('on');
      document.body.classList.toggle('locked', on);
      burger.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    var menuClose = document.getElementById('menuClose');
    if (menuClose) menuClose.addEventListener('click', function () {
      menu.classList.remove('on');
      document.body.classList.remove('locked');
      burger.setAttribute('aria-expanded', 'false');
      burger.focus();
    });
  }

  /* ---------------- page transition ---------------- */
  /* Nothing slides and nothing snaps: the cover fades in over the page we are
     leaving, the next page paints that same cover from its first frame, then the
     cover dissolves away while that page resolves out of a blur. */
  var veil = document.querySelector('.veil');
  function leaveTo(href) {
    try { sessionStorage.setItem('pr-cover', 'page'); } catch (e) {}
    document.documentElement.classList.add('pr-cover-on');
    window.setTimeout(function () { window.location.href = href; }, 300);
  }
  /* the nav waits for its pill to arrive before it turns the page, and it turns
     the page with this, so there is still one place that knows how a page leaves */
  window.__prLeave = leaveTo;
  /* the cover this page was handed dissolves here */
  function settleCover(fast) {
    var h = document.documentElement;
    if (!h.classList.contains('pr-arrive') && !h.classList.contains('pr-resolve')) return;
    if (reduce || STATIC) { h.classList.remove('pr-arrive', 'pr-arrive-dark', 'pr-resolve'); return; }
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        h.classList.add('pr-settle');
        h.classList.remove('pr-arrive', 'pr-resolve');
        window.setTimeout(function () { h.classList.remove('pr-settle', 'pr-arrive-dark'); }, fast ? 420 : 780);
      });
    });
  }
  settleCover(false);
  document.addEventListener('click', function (e) {
    /* a click the sting already claimed is not ours to navigate */
    if (e.defaultPrevented) return;
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    if (!href || href.charAt(0) === '#' || href.indexOf('mailto:') === 0 || href.indexOf('http') === 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (href === window.location.pathname.split('/').pop()) return;
    e.preventDefault();
    leaveTo(href);
  });

  /* ---------------- smooth scroll ---------------- */
  var lenis = null;
  if (Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.05, smoothWheel: true, touchMultiplier: 1.4 });
    window.__lenis = lenis;
    /* nothing scrolls behind the tap gate: the intro uncovers the page at its top */
    if (gateWillShow) { try { lenis.stop(); } catch (e) {} }
    if (gsap && ST) {
      gsap.registerPlugin(ST);
      lenis.on('scroll', ST.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (id.length < 2) return;
        var el = document.querySelector(id);
        if (!el) return;
        e.preventDefault();
        lenis.scrollTo(el, { offset: -70 });
      });
    });
  } else if (gsap && ST) {
    gsap.registerPlugin(ST);
  }

  /* ---------------- brand sting, fired by a deliberate click ---------------- */
  /* Nothing runs on page load. The sting is the transition into the work: a
     visitor clicks his name, Explore or See the work, the mark plays with its
     sound (that click is the gesture that unlocks audio), then we go where they
     were already going. Once per session; scrolling away dismisses it. */
  var sting = document.getElementById('sting');
  var stingUsed = false;
  function stingAllowed() {
    try { return sessionStorage.getItem('pr-sting') !== '1'; } catch (e) { return true; }
  }
  function playSting(href, brand) {
    var target = null;
    try { target = href ? new URL(href, location.href) : null; } catch (err) { target = null; }
    var samePage = !target || (target.pathname === location.pathname && target.search === location.search);
    if (!sting || reduce) { if (href && !brand) window.location.href = href; return; }
    /* a link that only reloads the page gets no intro, unless it is his name
       asking for it, which replays the intro in place instead of reloading */
    if (samePage && !brand) { window.location.href = href; return; }
    if (sting.classList.contains('is-on') || sting.classList.contains('is-handover')) return;
    var inPlace = brand && samePage;
    stingUsed = true;
    sting.classList.remove('is-out', 'is-handover', 'is-dissolve');
    sting.style.display = '';
    sting.style.transition = '';
    sting.style.removeProperty('--hand');
    sting.classList.add('is-on');
    sting.setAttribute('aria-hidden', 'false');
    stingSound();
    if (!inPlace) {
      var pre = document.createElement('link');
      pre.rel = 'prefetch'; pre.href = href;
      document.head.appendChild(pre);
    }
    /* The beats all land by about 1.35s, then the lockup holds still for half a
       second before anything uncovers, and the handover is a dissolve: a little
       over two seconds from click to the page underneath. */
    var BEATS_END = 1350, INTRO_PAUSE = 500;
    var HOLD_END = BEATS_END + INTRO_PAUSE, done = false, timers = [];
    function unbind() {
      timers.forEach(function (t) { window.clearTimeout(t); });
      window.removeEventListener('wheel', skip);
      window.removeEventListener('touchmove', skip);
      window.removeEventListener('keydown', skip);
      document.removeEventListener('pointerdown', skip, true);
    }
    function hideSting() {
      sting.classList.remove('is-on', 'is-handover', 'is-dissolve');
      sting.classList.add('is-out');
      sting.style.display = 'none';
    }
    function dissolve(fast) {
      if (done) return;
      done = true;
      unbind();
      /* the intro just finished: it, and only it, may bring the bed back */
      if (window.PRStingDone) { try { window.PRStingDone(); } catch (e) {} }
      if (inPlace) {
        /* there is no page to hand over to: the cover blurs away while this page resolves */
        if (reduce || STATIC) { hideSting(); return; }
        document.documentElement.classList.add('pr-resolve');
        sting.classList.add('is-dissolve');
        if (fast) sting.style.transitionDuration = '.32s,.32s';
        settleCover(fast);
        timers.push(window.setTimeout(hideSting, fast ? 380 : 700));
        return;
      }
      /* Leaving for another page. The lockup lets go first, the dark cover stays
         up through the navigation, and the arriving page dissolves it away from
         its own first frame, so the two covers are one continuous image. */
      if (fast) sting.style.setProperty('--hand', '.18s');
      sting.classList.add('is-handover');
      timers.push(window.setTimeout(function () {
        try { sessionStorage.setItem('pr-cover', 'sting'); } catch (e) {}
        window.location.href = href;
      }, fast ? 190 : 340));
    }
    function skip() { dissolve(true); }
    timers.push(window.setTimeout(function () { dissolve(false); }, HOLD_END));
    /* one tap, one wheel, one key anywhere continues: nothing can strand the visitor */
    document.addEventListener('pointerdown', skip, true);
    window.addEventListener('wheel', skip, { passive: true });
    window.addEventListener('touchmove', skip, { passive: true });
    window.addEventListener('keydown', skip);
    /* hard backstop: the cover can never stay up past 4.2s */
    timers.push(window.setTimeout(function () { dissolve(true); }, 2600));
  }
  function clearSting() {
    if (!sting) return;
    /* mid-handover the cover is deliberately still up: the next page takes it over */
    if (sting.classList.contains('is-handover')) return;
    sting.classList.remove('is-on', 'is-dissolve');
    sting.style.display = 'none';
  }
  function clearTransition() {
    /* a restored page must never come back with a cover over it */
    var h = document.documentElement;
    h.classList.remove('pr-arrive', 'pr-arrive-dark', 'pr-settle', 'pr-resolve', 'pr-cover-on');
    document.body.classList.remove('locked');
    var mn = document.getElementById('menu');
    if (mn) mn.classList.remove('on');
  }
  window.addEventListener('popstate', clearTransition);
  window.addEventListener('pageshow', function (e) {
    clearTransition();
    clearSting();
    if (!e.persisted) return;
    /* restored from the browser cache: put the entrance animations back on screen */
    document.querySelectorAll('[data-reveal]').forEach(function (el) { el.style.opacity = '1'; el.style.transform = 'none'; });
    document.querySelectorAll('.hero-line > span').forEach(function (s) { s.style.animation = 'none'; s.style.transform = 'none'; s.style.opacity = '1'; });
    document.querySelectorAll('[data-hero-fade]').forEach(function (el) { el.style.opacity = '1'; el.style.transform = 'none'; });
    if (window.ScrollTrigger) { try { ScrollTrigger.refresh(); } catch (err) {} }
  });
  window.addEventListener('pagehide', clearSting);
  /* the home footer sends you back to the top, it does not reload the page */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-top]') : null;
    if (!b) return;
    e.preventDefault();
    try {
      if (window.__lenis && window.__lenis.scrollTo) { window.__lenis.scrollTo(0, { duration: 1.1 }); return; }
    } catch (err) {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) return;
    /* if the page went away mid-handover (the browser's own menu, a call, a
       switch away) the navigation may never have happened. Coming back to a
       cover still up is the black screen: let it go. */
    if (sting && sting.classList.contains('is-handover')) {
      window.setTimeout(function () {
        if (sting.classList.contains('is-handover')) {
          sting.classList.remove('is-handover', 'is-on', 'is-dissolve');
          sting.classList.add('is-out');
          sting.style.display = 'none';
          document.documentElement.classList.remove('pr-resolve', 'pr-cover-on');
        }
      }, 700);
      return;
    }
    clearSting();
  });
  /* last resort: nothing may keep the cover up. If anything is still showing a
     full screen after ten seconds on the same page, take it down. */
  window.setTimeout(function () {
    if (!sting || sting.classList.contains('is-handover')) return;
    if (sting.style.display !== 'none' && !sting.classList.contains('is-on')) {
      sting.style.display = 'none';
      document.documentElement.classList.remove('pr-resolve', 'pr-cover-on');
    }
  }, 10000);

  /* The intro belongs to the first load of a session and to nothing else. A tap
     on his name, on Home in the burger menu, on the footer's Back to home, or on
     any other link goes where it says: no intro replay, and no sound turning on.
     A link to the page you are already on scrolls back to the top instead of
     reloading, which is what Home means when you are already home. */
  document.addEventListener('click', function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || a.target === '_blank') return;
    var href = a.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|https?:)/i.test(href)) return;
    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    var samePage = url.pathname === location.pathname && url.search === location.search;
    /* His rule: the mark in the header is the one link that behaves like opening
       the site fresh - it forgets that this session already had its intro, plays
       it with the sound, and spends it again. Home inside the burger menu, the
       footer's Back to home and every other link stay quiet: they only navigate. */
    if (a.classList.contains('nav-who') && !a.closest('#menu')) {
      /* A click that leaves the page only navigates. It must not clear the
         session's marks on the way out: doing that is what brought the tap gate
         back on the page it arrived at. The replay below happens in place, and
         it puts the marks straight back. */
      if (!samePage) return;
      try { sessionStorage.removeItem('pr-intro'); sessionStorage.removeItem('pr-sting'); } catch (err) {}
      e.preventDefault();
      try { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); } catch (err) { window.scrollTo(0, 0); }
      if (sting && !reduce) {
        /* the click is the gesture, so this replay carries the cue again: the
           first visit's cue is already spent, and a silent intro is not the
           intro he asked for when he taps his own name */
        window.setTimeout(function () { stingCueSpent = false; playSting(null, true); }, 40);
      }
      try {
        sessionStorage.setItem('pr-intro', '1');
        sessionStorage.setItem('pr-sting', '1');
        sessionStorage.setItem('pr-gate', '1');
      } catch (err) {}
      return;
    }
    if (!samePage) return;
    e.preventDefault();
    try { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); } catch (err) { window.scrollTo(0, 0); }
  }, true);

  /* ---------------- the tap gate: one screen, one tap, then the intro ----------------
     A page is not allowed to make a sound until the visitor has touched it, and
     the intro has a sound. So the first page of a session opens on one quiet
     screen instead of starting the title sequence into silence: his mark, a ring
     that breathes, and the word Tap. The whole screen is the target, so there is
     nothing to hunt for, and it is built from the intro's own colours and type so
     it reads as the opening frame of the site rather than as a browser prompt.
     The tap is the gesture the browser wants: the intro runs with its sound on it
     and the portfolio uncovers at the end of it. Once tapped, neither the gate nor
     the intro comes back in that session; a later visit goes straight in. A reader
     who asked for less motion still taps - that is the sound's own gesture - but
     skips the title sequence and gets the page at once. */
  var gateOn = false, gateEl = null;
  (function tapGate() {
    if (STATIC) return;
    if (!gateWillShow) return;
    /* the gate is the top of the page: a restored offset or a stray scroll is put
       back before the first frame, so the tap uncovers the top of the page */
    try { window.scrollTo(0, 0); } catch (e) {}
    gateOn = true;
    var g = document.createElement('div');
    g.className = 'gate';
    g.setAttribute('role', 'button');
    g.setAttribute('tabindex', '0');
    g.setAttribute('aria-label', 'Tap to start');
    g.innerHTML = '<span class="gate-in"><span class="gate-ring" aria-hidden="true"></span>' +
                  '<span class="gate-mark" aria-hidden="true">PR</span></span>' +
                  '<span class="gate-word" aria-hidden="true">Tap</span>';
    gateEl = g;
    root.classList.add('pr-gate');
    (document.body || root).appendChild(g);
    var done = false;
    function go() {
      if (done) return;
      done = true;
      try {
        sessionStorage.setItem('pr-intro', '1');
        sessionStorage.setItem('pr-sting', '1');
        sessionStorage.setItem('pr-gate', '1');
      } catch (e) {}
      root.classList.remove('pr-gate');
      gateOn = false;
      g.classList.add('is-going');
      /* nothing was allowed to scroll behind the gate, and the page is uncovered
         from its top: put the scroll back before anything is revealed */
      try { window.scrollTo(0, 0); } catch (e) {}
      if (lenis && lenis.scrollTo) { try { lenis.scrollTo(0, { immediate: true }); } catch (e) {} }
      if (lenis && lenis.start) { try { lenis.start(); } catch (e) {} }
      window.setTimeout(function () { if (g.parentNode) g.parentNode.removeChild(g); gateEl = null; }, reduce ? 240 : 460);
      if (reduce) {
        /* the tap is still what unlocks the sound, it just does not carry the
           title sequence with it */
        if (typeof window.PRStingSound === 'function') { try { window.PRStingSound(); } catch (e) {} }
        /* with no title sequence there is nothing for the intro's bed to sit
           under, so it ends as soon as the tap has landed */
        window.setTimeout(function () {
          if (typeof window.PRStingDone === 'function') { try { window.PRStingDone(); } catch (e) {} }
        }, 900);
        return;
      }
      playSting(null, true);
    }
    g.addEventListener('click', go);
    g.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k === 'Enter' || k === ' ' || k === 'Spacebar') { e.preventDefault(); go(); }
    });
  })();

  /* ---------------- the intro's sound, and why it had gone quiet ----------------
     A browser will not let a page make a sound until the visitor has touched it.
     The intro used to open on a click, which is a gesture, so its cue sounded;
     it now opens on the first load, where there is no gesture, so the cue was
     built into an audio context that had been made asleep and nothing came out.
     It waits for the touch instead. The mark plays as it always did, and the cue
     it carries is fired by the first tap, click or key anywhere on the page - the
     first moment the sound is allowed - so the sound arrives with the intro and
     not as something he had to go and find. One intro, one cue, one session: the
     listeners come off the moment it plays. */
  var gestureSeen = false;
  (function watchGesture() {
    var EVENTS = ['pointerdown', 'keydown', 'touchstart', 'click'];
    function note() {
      gestureSeen = true;
      EVENTS.forEach(function (ev) { window.removeEventListener(ev, note, true); });
    }
    EVENTS.forEach(function (ev) { window.addEventListener(ev, note, true); });
  })();
  var stingCueSpent = false;
  function stingSound() {
    if (stingCueSpent) return;
    if (gestureSeen) {
      stingCueSpent = true;
      if (typeof window.PRStingSound === 'function') { try { window.PRStingSound(); } catch (e) {} }
      return;
    }
    /* nothing may make a sound yet: hold the cue for the first touch */
    var EVENTS = ['pointerdown', 'keydown', 'touchstart', 'click'];
    function fire() {
      EVENTS.forEach(function (ev) { window.removeEventListener(ev, fire, true); });
      if (stingCueSpent) return;
      stingCueSpent = true;
      if (typeof window.PRStingSound === 'function') { try { window.PRStingSound(); } catch (e) {} }
    }
    EVENTS.forEach(function (ev) { window.addEventListener(ev, fire, true); });
  }

  /* ---------------- hero + reveals ---------------- */
  function heroIntro() {
    /* The hero animates from CSS the moment it paints; nothing to do here. */
    if (true) return;
    if (!canAnim) {
      document.querySelectorAll('.hero-line > span').forEach(function (s) { s.style.transform = 'none'; });
      return;
    }
    var lines = document.querySelectorAll('.hero-line > span');
    if (lines.length) {
      gsap.to(lines, { y: '0%', duration: .7, ease: 'expo.out', stagger: .05, delay: 0 });
    }
    var bits = document.querySelectorAll('[data-hero-fade]');
    if (bits.length) {
      gsap.fromTo(bits, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: 'power3.out', stagger: .04, delay: .05 });
    }
  }

  /* nothing may stay invisible because a reveal never fired: whatever is still
     hidden after a couple of seconds is shown as it is */
  window.setTimeout(function () {
    var hidden = document.querySelectorAll('[data-reveal]');
    for (var i = 0; i < hidden.length; i++) {
      var cs = window.getComputedStyle(hidden[i]);
      if (parseFloat(cs.opacity) < 0.05) { hidden[i].style.opacity = '1'; hidden[i].style.transform = 'none'; }
    }
  }, 2400);


  /* the deck: one tap spreads the stack into the grid. The first tap only
     opens the deck, later taps follow the card as before. */
  var decks = document.querySelectorAll('[data-deck]');
  for (var k = 0; k < decks.length; k++) {
    (function (deck) {
      var cards = [].slice.call(deck.querySelectorAll('.deck-card'));
      /* One card moves at a time. The deal is a CSS animation per card: the
         card sits in the stack until its turn, travels to its own cell, and
         then has no transform at all. Nothing has to be cleaned up afterwards,
         so a second tap, a scroll or a frozen tab cannot leave it half done. */
      var ORDER = [8, 9, 7, 6, 5, 4, 3, 2, 0, 1];   /* bottom row first */
      var SQUAT = { 8: 9, 7: 6, 5: 4, 3: 2 };       /* card -> the seat it tries first */
      var DUR = 620, LONG = 1100, GAP = 60;
      function centre(r, ref) {
        var dx = ref ? ref.left : 0, dy = ref ? ref.top : 0;
        return { x: r.left + r.width / 2 - dx, y: r.top + r.height / 2 - dy };
      }
      /* the ten grid seats are measured once, at load, while no card carries the
         stacked centring transform. a transitioned transform makes the rect read
         its own start value, so a rect read just after is-stacked comes off still
         reports the card sitting at the pile, and every seat collapses onto the
         deck centre. cached, a spread never depends on when a rect is read. */
      var seats = null;
      function measureSeats() {
        if (!cards.length) return null;
        var wasStacked = deck.classList.contains('is-stacked');
        var prevVis = deck.style.visibility;
        var prev = cards.map(function (c) { return c.style.transition; });
        deck.style.visibility = 'hidden';
        cards.forEach(function (c) { c.style.transition = 'none'; });
        if (wasStacked) deck.classList.remove('is-stacked');
        void deck.offsetWidth;
        var d = deck.getBoundingClientRect();
        var out = cards.map(function (c) {
          var r = c.getBoundingClientRect();
          return { x: r.left + r.width / 2 - d.left, y: r.top + r.height / 2 - d.top,
                   left: r.left - d.left, top: r.top - d.top, w: r.width, h: r.height };
        });
        if (wasStacked) deck.classList.add('is-stacked');
        cards.forEach(function (c, i) { c.style.transition = prev[i]; });
        deck.style.visibility = prevVis;
        void deck.offsetWidth;
        return out;
      }
      seats = measureSeats();
      if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
        document.fonts.ready.then(function () {
          if (!deck.getAttribute('data-open')) seats = measureSeats();
        });
      }
      function remeasure() {
        if (!deck.getAttribute('data-open')) seats = measureSeats();
      }
      window.addEventListener('resize', remeasure);
      window.addEventListener('orientationchange', remeasure);
      function spread() {
        if (deck.getAttribute('data-open')) return;
        deck.setAttribute('data-open', '1');
        var hint = deck.parentNode.querySelector('[data-deck-hint]');
        var hintText = deck.parentNode.querySelector('[data-deck-hint-text]');
        if (hint && hintText) {
          hint.classList.add('is-swap');
          window.setTimeout(function () {
            hintText.textContent = hintText.getAttribute('data-hint-open') || hintText.textContent;
            hint.classList.remove('is-swap');
          }, 200);
        }
        /* both measurements are taken against the deck's own box: the page can
           scroll between them (the box grows as the stack is removed), and a
           scroll would otherwise shift one of the two and throw the journeys off */
        var dr0 = deck.getBoundingClientRect();
        var h0 = dr0.height;
        /* the stack's own place, worked out from the deck box and each card's
           fan offset rather than measured: measuring the stacked cards caught
           them before their own centring transform was in effect, which put the
           whole pile half a card to the right */
        var dcs = window.getComputedStyle(deck);
        var fanX = parseFloat(dcs.getPropertyValue('--fan-x')) || 0;
        var fanY = parseFloat(dcs.getPropertyValue('--fan-y')) || 0;
        var SIDE = { 1: -1, 2: 1 };   /* card index -> which way its back is fanned */
        var pile = cards.map(function (c, i) {
          var side = SIDE[i] || 0;
          var sx = side * fanX;
          var sy = side ? fanY : 0;
          var r = c.getBoundingClientRect();
          return { x: dr0.width / 2 + sx, y: 8 + r.height / 2 + sy };
        });
        if (!seats) seats = measureSeats();
        deck.classList.remove('is-stacked');
        var dr1 = deck.getBoundingClientRect();
        var cellRects = seats.map(function (s) { return { x: s.left, y: s.top, w: s.w, h: s.h }; });
        var cells = seats.map(function (s) { return { x: s.x, y: s.y }; });
        var h1 = dr1.height;
        /* the empty seats, so the grid is visible while it fills */
        var old = deck.querySelector('.deck-ghosts');
        if (old) old.parentNode.removeChild(old);
        var ghosts = document.createElement('div');
        ghosts.className = 'deck-ghosts';
        ghosts.setAttribute('aria-hidden', 'true');
        cellRects.forEach(function (r) {
          var g = document.createElement('span');
          g.className = 'deck-ghost';
          g.style.left = Math.round(r.x) + 'px';
          g.style.top = Math.round(r.y) + 'px';
          g.style.width = Math.round(r.w) + 'px';
          g.style.height = Math.round(r.h) + 'px';
          ghosts.appendChild(g);
        });
        deck.appendChild(ghosts);
        var rows = window.getComputedStyle(deck).gridTemplateRows;
        var t = 0;
        /* the same beats the animations run on, kept so the page can follow them */
        var deal = [];
        cards.forEach(function (c) { c.classList.remove('is-nudge'); });
        ORDER.forEach(function (i) {
          var c = cards[i], to = cells[i];
          var squat = SQUAT[i];
          var dur = (squat === undefined) ? DUR : LONG;
          deal.push({ i: i, start: t, dur: dur });
          c.style.setProperty('--fx', Math.round(pile[i].x - to.x) + 'px');
          c.style.setProperty('--fy', Math.round(pile[i].y - to.y) + 'px');
          c.style.setProperty('--d', t + 'ms');
          c.style.animationDuration = dur + 'ms';
          if (squat !== undefined) {
            c.style.setProperty('--wx', Math.round(cells[squat].x - to.x) + 'px');
            c.style.setProperty('--wy', Math.round(cells[squat].y - to.y) + 'px');
            c.classList.add('deck-squat');
          }
          t += dur + GAP;
        });
        /* pin the rows for the moment the box grows, so the cards already in
           place do not get dragged by a squeezed grid */
        deck.style.gridTemplateRows = rows;
        deck.style.height = h0 + 'px';
        void deck.offsetWidth;
        deck.style.transition = 'height 420ms cubic-bezier(.3,.7,.25,1)';
        deck.style.height = h1 + 'px';
        deck.classList.add('is-open');
        followRows(deal);
        /* the inline box height is only needed while it grows; if this timer
           never fires the value it leaves behind is still the correct one */
        window.setTimeout(function () {
          deck.style.transition = '';
          deck.style.height = '';
          deck.style.gridTemplateRows = '';
        }, 900);
        /* the seats go when the last card has landed; leaving them behind would
           be harmless, they sit exactly under the cards */
        window.setTimeout(function () {
          if (ghosts.parentNode) ghosts.parentNode.removeChild(ghosts);
        }, t + 400);
      }
      /* ---------------- the page follows the deal ----------------
         A tap deals ten cards out of the pile, bottom row first, and until now
         the page stood still while they went: a card that lands below the fold
         was dealt where nobody could see it. This walks the page along with the
         rows as they settle. One continuous glide, one stop per row rather than
         one per card, and it ends on the top row - card 01 lands last and that
         row is the top of the grid - so the spread finishes with the grid's own
         top in view. A hand on the page (a wheel, a finger, a key, a tap) takes
         the page back at once, so nobody is ever dragged along by it, and a
         reader who asked for less motion gets the finished grid and no movement. */
      var followRaf = null;
      function stopFollow() {
        if (followRaf) { window.cancelAnimationFrame(followRaf); followRaf = null; }
      }
      function scrollToY(y) {
        /* Lenis owns the scroll on this site: going round it would leave its own
           position behind and the next tick would drag the page back */
        if (lenis && lenis.scrollTo) { lenis.scrollTo(y, { immediate: true, force: true }); return; }
        window.scrollTo(0, y);
      }
      function easeInOut(u) {
        return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      }
      function followRows(deal) {
        stopFollow();
        if (reduce || !canAnim || !seats || !deal || !deal.length) return;
        var docTop = deck.getBoundingClientRect().top + window.scrollY;
        var vh = window.innerHeight;
        var navH = nav ? nav.getBoundingClientRect().height : 72;
        /* one stop per row: the cards of a row share a top, and they land within
           a few hundred milliseconds of each other */
        var rowsOut = [], byTop = {};
        deal.forEach(function (s) {
          var seat = seats[s.i];
          if (!seat) return;
          var key = Math.round(seat.top);
          var row = byTop[key];
          if (!row) { row = byTop[key] = { top: seat.top, h: seat.h || 0, start: s.start, land: s.start + s.dur }; rowsOut.push(row); }
          row.h = Math.max(row.h, seat.h || 0);
          row.start = Math.min(row.start, s.start);
          row.land = Math.max(row.land, s.start + s.dur);
        });
        if (!rowsOut.length) return;
        /* Only the rows that would be out of sight are worth a move, and then the
           least move that shows the whole row: the page is following the cards,
           not touring the grid. The last row is the top of the grid, tucked under
           the nav, because that is where card 01 lands last. */
        var segs = [], yPrev = window.scrollY, tPrev = 0;
        rowsOut.forEach(function (row, idx) {
          var last = idx === rowsOut.length - 1;
          var rowTop = docTop + row.top;
          var rowH = row.h || 0;
          var y;
          if (last) {
            y = rowTop - navH - 18;
          } else {
            var lo = rowTop + rowH + 40 - vh;      /* row fully in, at the bottom edge */
            var hi = rowTop - navH - 40;           /* row fully in, just under the nav */
            if (lo > hi) { lo = hi = rowTop - vh * 0.5; }
            y = Math.min(Math.max(yPrev, lo), hi);
            if (Math.abs(y - yPrev) < 2) return;   /* already in sight: stay still */
          }
          y = Math.max(0, y);
          /* one move per row at most, never a slow creep across the whole deal,
             and a longer way to go gets more time so it never lurches */
          var arrive = Math.max(tPrev + 200, row.land - 90);
          var need = Math.min(1900, Math.max(700, Math.abs(y - yPrev) * 1.9));
          var t0 = Math.max(tPrev, arrive - need);
          segs.push({ t0: t0, t1: arrive, y0: yPrev, y1: y });
          tPrev = arrive;
          yPrev = y;
        });
        if (!segs.length) return;
        var end = tPrev + 160;
        var t0 = (window.performance && performance.now) ? performance.now() : Date.now();
        function now() { return ((window.performance && performance.now) ? performance.now() : Date.now()) - t0; }
        function frame() {
          followRaf = null;
          var t = now(), y = segs[segs.length - 1].y1;
          for (var i = 0; i < segs.length; i++) {
            var s = segs[i];
            if (t <= s.t0) { y = s.y0; break; }
            if (t < s.t1) { y = s.y0 + (s.y1 - s.y0) * easeInOut((t - s.t0) / (s.t1 - s.t0)); break; }
            y = s.y1;
          }
          /* the grid is still growing for the first half second, so the page's
             own end moves under us: never ask for a position it cannot reach */
          var max = document.documentElement.scrollHeight - window.innerHeight;
          scrollToY(Math.max(0, Math.min(y, max > 0 ? max : 0)));
          if (t < end) followRaf = window.requestAnimationFrame(frame);
          else unbind();
        }
        function unbind() {
          window.removeEventListener('wheel', unbind);
          window.removeEventListener('touchstart', unbind);
          window.removeEventListener('touchmove', unbind);
          window.removeEventListener('keydown', unbind);
          window.removeEventListener('pointerdown', unbind, true);
          document.removeEventListener('visibilitychange', unbind);
          stopFollow();
        }
        window.addEventListener('wheel', unbind, { passive: true });
        window.addEventListener('touchstart', unbind, { passive: true });
        window.addEventListener('touchmove', unbind, { passive: true });
        window.addEventListener('keydown', unbind);
        window.addEventListener('pointerdown', unbind, true);
        document.addEventListener('visibilitychange', unbind);
        followRaf = window.requestAnimationFrame(frame);
      }

      deck.addEventListener('click', function (e) {
        if (deck.getAttribute('data-open')) return;
        e.preventDefault();
        spread();
      }, true);
      deck.addEventListener('focusin', function () { spread(); });
      window.addEventListener('resize', function () {
        if (!deck.getAttribute('data-open')) return;
        deck.style.transition = '';
        deck.style.height = '';
        deck.style.gridTemplateRows = '';
      });
      /* one gentle nudge of the top card, the first time the deck is on screen */
      if ('IntersectionObserver' in window && cards.length) {
        var seen = false;
        var io = new window.IntersectionObserver(function (entries) {
          for (var e = 0; e < entries.length; e++) {
            if (entries[e].isIntersecting && !seen) {
              seen = true;
              io.disconnect();
              window.setTimeout(function () { cards[0].classList.add('is-nudge'); }, 400);
              window.setTimeout(function () { cards[0].classList.remove('is-nudge'); }, 1900);
            }
          }
        }, { threshold: 0.5 });
        io.observe(deck);
      }
    })(decks[k]);
  }

  /* the say-hello form: every copy of it is wired the same way, so the home
     form and the contact form cannot drift apart */
  var sayForms = document.querySelectorAll('form[data-sayhi]');
  for (var sf = 0; sf < sayForms.length; sf++) {
    (function (form) {
      var wa = form.querySelector('[data-sayhi-wa]');
      var mail = form.querySelector('[data-sayhi-mail]');
      if (!wa || !mail) return;
      function val(k) {
        var el = form.querySelector('[data-f="' + k + '"]');
        return el ? el.value.trim() : '';
      }
      function upd() {
        var s = 'Hi Prathamesh, I want to connect with you.';
        var name = val('name'), role = val('role'), email = val('email'),
            phone = val('phone'), msg = val('msg');
        if (name) s += '\n\nName: ' + name;
        if (role) s += '\nDesignation: ' + role;
        if (email) s += '\nEmail: ' + email;
        if (phone) s += '\nPhone: ' + phone;
        if (msg) s += '\n\n' + msg;
        wa.href = 'https://wa.me/918652087746?text=' + encodeURIComponent(s);
        mail.href = 'mailto:prathameshrankhambe@gmail.com?subject=' +
                    encodeURIComponent('Hello from your portfolio') + '&body=' + encodeURIComponent(s);
      }
      form.addEventListener('input', upd);
      form.addEventListener('change', upd);
      upd();
    })(sayForms[sf]);
  }

  function reveals() {
    var items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;
    if (!canAnim) {
      items.forEach(function (el) { el.style.opacity = 1; el.style.transform = 'none'; });
      return;
    }
    items.forEach(function (el) {
      var d = parseFloat(el.getAttribute('data-delay') || '0');
      gsap.to(el, {
        opacity: 1, y: 0, duration: .55, ease: 'power2.out', delay: d,
        scrollTrigger: { trigger: el, start: 'top 99%', once: true }
      });
    });
  }

  function bars() {
    var b = document.querySelectorAll('.bar-track i');
    if (!b.length) return;
    b.forEach(function (i) {
      var pct = i.getAttribute('data-pct') || '70';
      if (!canAnim) { i.style.width = pct + '%'; return; }
      gsap.to(i, { width: pct + '%', duration: 1.2, ease: 'power2.out',
        scrollTrigger: { trigger: i, start: 'top 92%', once: true } });
    });
  }

  function counters() {
    document.querySelectorAll('[data-count]').forEach(function (el) {
      var to = parseFloat(el.getAttribute('data-count'));
      var suffix = el.getAttribute('data-suffix') || '';
      if (!canAnim) { el.textContent = to + suffix; return; }
      var o = { v: 0 };
      gsap.to(o, { v: to, duration: 1.4, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        onUpdate: function () { el.textContent = Math.round(o.v) + suffix; } });
    });
  }

  function marquee() {
    var track = document.querySelector('.marq-track');
    if (!track || !canAnim) return;
    var dir = 1;
    var tween = gsap.to(track, { xPercent: -50, duration: 26, ease: 'none', repeat: -1 });
    if (ST) {
      ScrollTrigger.create({
        onUpdate: function (self) {
          var v = self.getVelocity() / 260;
          dir = v < 0 ? -1 : 1;
          tween.timeScale(gsap.utils.clamp(.4, 4, Math.abs(v) || 1));
          gsap.to(track, { x: dir > 0 ? 0 : 0, duration: 0 });
        }
      });
    }
  }

  function heroScroll() {
    var hero = document.querySelector('.hero');
    if (!hero || !canAnim || !ST) return;
    var inner = hero.querySelector('.hero-stage');
    var glow = hero.querySelectorAll('.hero-glow i');
    if (inner) {
      gsap.to(inner, { y: -70, opacity: .25, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    }
    if (glow.length) {
      glow.forEach(function (g, i) {
        gsap.to(g, { y: (i + 1) * 60, ease: 'none',
          scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      });
    }
  }

  function parallaxMedia() {
    if (!canAnim || !ST) return;
    document.querySelectorAll('[data-parallax] img').forEach(function (img) {
      gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none',
        scrollTrigger: { trigger: img.closest('[data-parallax]'), start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }

  function pinnedTrack() {
    var wrap = document.querySelector('.track-wrap');
    var track = document.querySelector('.track');
    if (!wrap || !track || !canAnim || !ST) return;
    var mq = window.matchMedia('(min-width: 821px)');
    if (!mq.matches) return;
    var dist = function () { return track.scrollWidth - window.innerWidth + 80; };
    gsap.to(track, {
      x: function () { return -dist(); },
      ease: 'none',
      scrollTrigger: {
        trigger: wrap, start: 'top top', end: function () { return '+=' + dist(); },
        pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1
      }
    });
  }

  function progressBar() {
    if (window.matchMedia('(max-width: 900px)').matches) return;
    var bar = document.createElement('div');
    bar.className = 'progress';
    document.body.appendChild(bar);
    var set = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0) + '%';
    };
    set();
    window.addEventListener('scroll', set, { passive: true });
    window.addEventListener('resize', set);
  }


  /* ---------------- obvious paths ----------------
     Every skill area is one click from the first screen: a chip row under the
     hero buttons, and a Skills menu in the nav. Added here so the pages stay
     small and the list lives in one place. */
  var AREAS = [
    ['skill-performance.html', 'Performance'],
    ['skill-seo.html', 'SEO &amp; Content'],
    ['skill-social.html', 'Social'],
    ['skill-comms.html', 'Email &amp; Comms'],
    ['skill-ai.html', 'AI Tools'],
    ['skill-automation.html', 'Automation'],
    ['skill-creative.html', 'Creative &amp; Video']
  ];
  function areaLinks() {
    var navSkills = document.querySelector('.nav-links a[href="skills.html"]');
    if (navSkills && !navSkills.parentNode.classList.contains('has-menu')) {
      var wrap = document.createElement('span');
      wrap.className = 'has-menu';
      navSkills.parentNode.insertBefore(wrap, navSkills);
      wrap.appendChild(navSkills);
      var panel = document.createElement('div');
      panel.className = 'nav-menu';
      panel.innerHTML = AREAS.map(function (a) {
        return '<a href="' + a[0] + '">' + a[1] + '</a>';
      }).join('');
      wrap.appendChild(panel);
    }
    var menu = document.getElementById('menu');
    if (menu && !menu.querySelector('.menu-areas')) {
      var box = document.createElement('div');
      box.className = 'menu-areas';
      box.innerHTML = AREAS.map(function (a) {
        return '<a href="' + a[0] + '">' + a[1] + '</a>';
      }).join('');
      menu.appendChild(box);
    }
  }

  function cornerPortrait() {
    if (window.matchMedia('(max-width: 900px)').matches) return;
    var el = document.createElement('a');
    el.className = 'corner-portrait';
    el.href = 'profile.html';
    el.setAttribute('aria-label', 'Prathamesh Rankhambe, profile');
    document.body.appendChild(el);
    if (!canAnim) return;
    gsap.from(el, { scale: .55, opacity: 0, duration: 1, ease: 'back.out(1.7)', delay: .5 });
    gsap.to(el, { y: -9, duration: 3.4, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 1.4 });
  }

  function cursorGlow() {
    if (!canAnim || window.matchMedia('(hover: none)').matches) return;
    var g = document.createElement('div');
    g.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:280px;height:280px;border-radius:50%;pointer-events:none;z-index:2;opacity:0;filter:blur(38px);background:radial-gradient(closest-side,var(--glow),transparent 72%);mix-blend-mode:screen;transition:opacity .6s';
    document.body.appendChild(g);
    var q = gsap.quickTo(g, 'x', { duration: .7, ease: 'power3' });
    var qy = gsap.quickTo(g, 'y', { duration: .7, ease: 'power3' });
    var moved = false;
    window.addEventListener('mousemove', function (e) {
      if (!moved) { moved = true; q(e.clientX - 140); qy(e.clientY - 140); }
      /* it only exists once a pointer is actually moving, never as a static blob */
      g.style.opacity = root.getAttribute('data-theme') === 'light' ? '0' : '.08';
      q(e.clientX - 140); qy(e.clientY - 140);
    }, { passive: true });
  }

  /* Failsafe: if anything stops the entrance animations finishing (a restored
     page, a stalled ticker, a script error), the content still ends up on screen.
     Nothing here is allowed to leave a visitor looking at an empty page. */
  function failsafe() {
    window.setTimeout(function () {
      document.querySelectorAll('[data-reveal], [data-hero-fade], .hero-stage').forEach(function (el) {
        if (parseFloat(window.getComputedStyle(el).opacity) < .9) {
          el.style.opacity = '1';
          el.style.transform = 'none';
        }
      });
      var st = document.getElementById('sting');
      if (st && !st.classList.contains('is-on')) st.style.display = 'none';
    }, 1200);
  }

  function boot() {
    if (gsap && ST) gsap.registerPlugin(ST);
    heroIntro();
    reveals();
    bars();
    counters();
    marquee();
    heroScroll();
    parallaxMedia();
    pinnedTrack();
    areaLinks();
    progressBar();
    cursorGlow();
    if (ST) {
      window.addEventListener('load', function () { ST.refresh(); });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
    }
  }

  /* The page sets itself up right away; the sting runs beside it, never in front of it. */
  failsafe();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { boot(); });
  } else {
    boot();
  }
})();

/* share button + slow background drift */
(function () {
  var btn = document.getElementById('shareBtn');
  if (btn) {
    btn.addEventListener('click', function () {
      var url = location.origin + location.pathname;
      var data = { title: 'Prathamesh Rankhambe, digital marketing', text: 'Portfolio of Prathamesh Rankhambe', url: url };
      var reset = function (txt) { var old = btn.textContent; btn.textContent = txt; setTimeout(function () { btn.textContent = old; }, 1800); };
      if (navigator.share) { navigator.share(data).catch(function () {}); return; }
      if (navigator.clipboard) { navigator.clipboard.writeText(url).then(function () { reset('Link copied'); }, function () { reset(url); }); return; }
      reset(url);
    });
  }
  var blobs = document.querySelectorAll('.bg-fx i');
  if (blobs.length && window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.gsap.to(blobs, {
      x: 'random(-70,70)', y: 'random(-60,60)', scale: 'random(1.04,1.22)',
      duration: 20, ease: 'sine.inOut', repeat: -1, repeatRefresh: true,
      stagger: { each: 3.5, from: 'random' }
    });
  }
})();

/* a row that never ends: it drifts on its own, slowly enough to read, and it
   loops with no seam. One extra copy of the cards makes the wrap invisible, and
   every move is put back inside the loop, so a finger, a wheel, a key or a flick
   cannot drag it to an end and leave it there. A hand on it stops the drift and
   letting go starts it again at the same slow speed; the pill stops it for good
   until it is pressed again. Each row says which way it drifts with
   data-walk="left|right". It rests while the tab is hidden and never moves at
   all when the reader asked for less motion. */
(function () {
  var rows = document.querySelectorAll('[data-walk]');
  if (!rows.length) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var SPEED = 40;      /* px per second: about a card every 7-12s, fast enough to see moving */
  var IDLE_MS = 1600;  /* a hand off it for this long and it picks up again */

  function init(row) {
    var dir = row.getAttribute('data-walk') === 'right' ? -1 : 1;
    var scope = row.closest('.sec') || row.parentNode;
    var btn = scope.querySelector('.gal-toggle');
    var off = false, raf = null, idle = null, last = 0, setW = 0;

    /* one extra copy, hidden from screen readers and out of the tab order, so the
       row can wrap with no gap and no visible jump. A row drifting rightwards
       carries its copy in front, so the cards it starts on are the real ones. */
    if (!row.hasAttribute('data-doubled')) {
      /* a row that drifts rightwards puts its last card first: then the space in
         front of the first card is already filled, on the first frame, with no
         scroll offset to set and nothing that a late layout can undo */
      if (dir < 0 && row.children.length > 1) row.insertBefore(row.lastElementChild, row.firstElementChild);
      var originals = [].slice.call(row.children);
      var frag = document.createDocumentFragment();
      originals.forEach(function (el) {
        var c = el.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        c.removeAttribute('data-reveal');
        c.removeAttribute('data-parallax');
        var inner = c.querySelectorAll('[data-reveal], [data-parallax]');
        for (var j = 0; j < inner.length; j++) {
          inner[j].removeAttribute('data-reveal');
          inner[j].removeAttribute('data-parallax');
        }
        var f = c.querySelectorAll('a, button');
        for (var i = 0; i < f.length; i++) { f[i].tabIndex = -1; }
        frag.appendChild(c);
      });
      if (dir < 0) { row.insertBefore(frag, row.firstChild); } else { row.appendChild(frag); }
      row.setAttribute('data-doubled', String(originals.length));
    }
    var count = parseInt(row.getAttribute('data-doubled'), 10) || 0;

    var pad = 0, maxX = 0;
    function measure() {
      if (!count || row.children.length < count + 1) return;
      var d = row.children[count].offsetLeft - row.children[0].offsetLeft;
      if (d > 0) setW = d;
      pad = step() * 0.5;
      maxX = Math.max(0, row.scrollWidth - row.clientWidth);
    }
    function step() {
      var s2 = row.children.length > 1 ? row.children[1].offsetLeft - row.children[0].offsetLeft : 0;
      return s2 > 0 ? s2 : 0;
    }
    /* The cards repeat exactly every setW pixels, so a position one loop either
       side of the band shows the same cards in the same places. Any position
       outside the band is put back inside it, which is what makes the row
       endless: there is no first card to start at and no last card to stop on. */
    function loopBand() {
      if (!setW) return null;
      var max = maxX || Math.max(0, row.scrollWidth - row.clientWidth);
      if (max < setW + 1) return null;          /* too short to loop: leave it alone */
      /* the row that drifts leftwards starts its copy in front, so its real
         cards sit one loop along: it keeps half a card of the copy in view at
         the turn, which is why its band starts half a card in */
      var lo = dir > 0 ? 0 : Math.min(pad, max - setW);
      return [lo, lo + setW];
    }
    function rewrap(x) {
      var b = loopBand();
      if (!b) return x;
      var lo = b[0], w = b[1] - b[0];
      if (x >= b[1]) return lo + ((x - lo) % w);
      if (x < lo) return b[1] - ((lo - x) % w);
      return x;
    }
    /* a row drifting rightwards starts part-way round, so the cards before 01 are
       already on screen and the row reads as a loop from its first frame */
    function park() {
      /* nothing to park any more: the rotated first card does the job, so a late
         layout on a phone cannot leave the row starting on an empty edge */
      measure();
    }
    function frame(ts) {
      raf = null;
      if (off || document.hidden || reduce.matches) { last = 0; return; }
      if (!setW) measure();
      if (!last) last = ts;
      var dt = Math.min(0.1, (ts - last) / 1000);   /* a slow phone still gets its full speed, a stall cannot jump it */
      last = ts;
      if (setW > 0) row.scrollLeft = rewrap(row.scrollLeft + dir * SPEED * dt);
      raf = window.requestAnimationFrame(frame);
    }
    /* no card snapping on a row that drifts: a snap on release would yank it
       back to a card boundary every time a hand left it */
    row.style.scrollSnapType = 'none';
    /* whatever moves the row - a finger, a wheel, a key, a fast flick - is
       wrapped the moment it passes a loop boundary, so the row is endless in
       both directions and never sits at an end waiting to be picked up again */
    var wrapping = false;
    row.addEventListener('scroll', function () {
      if (wrapping) return;
      var x = row.scrollLeft, y = rewrap(x);
      if (y === x) return;
      wrapping = true;
      row.scrollLeft = y;
      wrapping = false;
    }, { passive: true });
    function start() {
      if (raf || off || reduce.matches) return;
      measure();
      if (dir < 0 && setW > 0 && row.scrollLeft < 1) { var st = step(); row.scrollLeft = st > 0 && setW > st ? setW - st : setW; }
      last = 0;
      raf = window.requestAnimationFrame(frame);
    }
    function stop() {
      if (raf) { window.cancelAnimationFrame(raf); raf = null; }
      last = 0;
    }
    function hold() { stop(); window.clearTimeout(idle); }
    function release() { window.clearTimeout(idle); idle = window.setTimeout(start, IDLE_MS); }

    ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(function (ev) {
      row.addEventListener(ev, hold, { passive: true });
    });
    ['pointerup', 'pointercancel', 'touchend', 'touchcancel'].forEach(function (ev) {
      window.addEventListener(ev, release, { passive: true });
    });
    row.addEventListener('mouseleave', release);
    row.addEventListener('focusin', hold);
    row.addEventListener('focusout', release);
    row.addEventListener('mouseenter', hold);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { hold(); } else if (!off) { release(); }
    });
    if (reduce.addEventListener) {
      reduce.addEventListener('change', function () {
        if (reduce.matches) { hold(); } else if (!off) { release(); }
      });
    }
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    var imgs = row.querySelectorAll('img');
    for (var k = 0; k < imgs.length; k++) {
      if (!imgs[k].complete) imgs[k].addEventListener('load', measure);
    }
    if (btn) {
      btn.addEventListener('click', function () {
        off = !off;
        btn.setAttribute('aria-pressed', off ? 'true' : 'false');
        btn.textContent = off ? 'Play' : 'Pause';
        btn.setAttribute('aria-label', (off ? 'Play' : 'Pause') + ' the row');
        if (off) { hold(); } else { start(); }
      });
    }
    /* nothing waits for the page, the fonts or the images: the row starts moving
       the moment it exists. A row that drifts rightwards is parked first, and it
       stays out of sight for that one frame so it never flashes its first card at
       the edge before it is looped. */
    if (dir < 0) row.style.visibility = 'hidden';
    park();
    row.style.visibility = '';
    [40, 160, 500, 1400].forEach(function (t) { window.setTimeout(park, t); });
    window.addEventListener('resize', park);
    if (!reduce.matches) start();
  }

  rows.forEach(init);
})();

/* the nav, in two parts that share one measurement of the row.

   The blob: a soft pill that sits under the page you are on, slides to whichever
   link the pointer is on, slides and stays when a link is clicked, and goes back
   when the pointer leaves the row. One tween owns it, and a new move kills the
   old one before it starts, so hovering across the row and clicking after a pause
   both settle cleanly instead of two moves fighting over the same pixels.

   It is also a switch: press anywhere on the row and pull sideways and the pill
   comes with you; let go and it settles on the nearest item, and if it was let go
   over an item it goes there. A press that is not clearly sideways is left alone,
   so a phone can still scroll the page instead of dragging the nav.

   One gesture, in order: a click slides the pill to that item and the page turns
   after it has arrived. Nothing else is delayed - a link outside the row, a new
   tab and a modified click all behave exactly as they did.

   Every position is measured against the row of links itself, so the nav's own
   padding, the gaps between links and a late font cannot throw it off; a resize
   re-places it instead of sliding it from a stale spot. The links are read fresh
   on every move, because the Skills item gets a dropdown wrapped around it later
   in the page's life.

   The entrance: the links arrive one after another on the first page of a visit,
   left to right, and the blob settles in after them. It does not run again when
   the page arrived from another page of this site (the cover is already up), and
   a page restored from the browser cache is left exactly as it was. Under
   reduced motion none of it happens: the links are simply there. */
(function () {
  var row = document.querySelector('.nav-links');
  if (!row) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!row.querySelectorAll('a').length) return;

  var blob = document.createElement('span');
  blob.className = 'nav-blob';
  blob.setAttribute('aria-hidden', 'true');
  row.insertBefore(blob, row.firstChild);

  /* A press that starts on a link is still the start of a drag. Left alone, the
     browser begins its own link drag, which cancels the pointer stream and eats
     the release, so nothing ever navigated. */
  row.addEventListener('dragstart', function (e) { e.preventDefault(); });
  [].forEach.call(row.querySelectorAll('a'), function (a) { a.setAttribute('draggable', 'false'); });

  var hovered = null, shown = false, ready = false, tween = null;
  var PILL = .4;          /* the pill's own travel time */
  var TURN = 380;         /* the page turns just after it, never later */

  /* every nav link, in order, without the ones inside the Skills dropdown */
  function slots() {
    var out = [], all = row.querySelectorAll('a');
    for (var i = 0; i < all.length; i++) {
      if (all[i].closest && all[i].closest('.nav-menu')) continue;
      out.push(all[i]);
    }
    return out;
  }
  function currentPage() {
    var all = slots();
    for (var i = 0; i < all.length; i++) {
      if (all[i].getAttribute('aria-current') === 'page') return all[i];
    }
    return null;
  }

  /* the pill is a little wider and a little taller than the word it sits under,
     and it is measured against the row's own box rather than offsetLeft, because
     the Skills item sits inside a wrapper of its own */
  function geo(link) {
    var r = row.getBoundingClientRect(), l = link.getBoundingClientRect();
    return { x: l.left - r.left - 8, y: l.top - r.top - 4,
             w: l.width + 16, h: l.height + 8 };
  }
  function apply(g, animate) {
    if (!window.gsap) {
      blob.style.transform = 'translate(' + g.x + 'px,' + g.y + 'px)';
      blob.style.width = g.w + 'px';
      blob.style.height = g.h + 'px';
      return;
    }
    if (tween) { tween.kill(); tween = null; }
    if (!animate) { window.gsap.set(blob, { x: g.x, y: g.y, width: g.w, height: g.h }); return; }
    tween = window.gsap.to(blob, { x: g.x, y: g.y, width: g.w, height: g.h,
      duration: PILL, ease: 'power2.out',
      onComplete: function () { tween = null; } });
  }
  function hide() { blob.classList.remove('is-on'); shown = false; }
  function show(link, animate) {
    if (!link || reduce.matches || !row.offsetWidth) { hide(); return; }
    apply(geo(link), !!animate && shown);
    blob.classList.add('is-on');
    shown = true;
  }
  function rest(animate) {
    if (hovered && row.contains(hovered)) { show(hovered, animate); return; }
    show(currentPage(), animate);
  }
  function resnap() {
    if (reduce.matches || !row.offsetWidth) { hide(); return; }
    rest(false);
  }

  /* one listener on the row, so a link that appears or gets wrapped later still
     works: the pointer, the keyboard and the click all go through here */
  function linkIn(target) {
    var a = target && target.closest ? target.closest('a') : null;
    if (!a || !row.contains(a)) return null;
    if (a.closest('.nav-menu')) return null;
    return a;
  }
  row.addEventListener('pointerover', function (e) {
    if (drag && drag.active) return;
    var a = linkIn(e.target);
    if (!a || a === hovered) return;
    hovered = a;
    show(a, true);
  });
  row.addEventListener('pointerleave', function () { if (drag && drag.active) return; hovered = null; rest(true); });
  row.addEventListener('focusin', function (e) {
    var a = linkIn(e.target);
    if (a) { hovered = a; show(a, true); }
  });
  row.addEventListener('focusout', function (e) {
    if (!row.contains(e.relatedTarget)) { hovered = null; rest(true); }
  });

  /* ---------------- the drag ---------------- */
  var drag = null, swallowClick = false;

  function rowBox() { return row.getBoundingClientRect(); }
  function pillNow() {
    var b = blob.getBoundingClientRect(), r = rowBox();
    return { x: b.left - r.left, y: b.top - r.top, w: b.width, h: b.height };
  }
  function nearestLink(clientX) {
    var all = slots(), best = null, bestD = Infinity;
    for (var i = 0; i < all.length; i++) {
      var r = all[i].getBoundingClientRect();
      var d = Math.abs(clientX - (r.left + r.width / 2));
      if (d < bestD) { bestD = d; best = all[i]; }
    }
    return best;
  }
  function linkUnder(clientX, clientY) {
    var all = slots();
    for (var i = 0; i < all.length; i++) {
      var r = all[i].getBoundingClientRect();
      if (clientX >= r.left - 8 && clientX <= r.right + 8 && clientY >= r.top - 10 && clientY <= r.bottom + 10) return all[i];
    }
    return null;
  }
  function movePill(x, y) {
    if (window.gsap) { window.gsap.set(blob, { x: x, y: y }); return; }
    blob.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  }
  row.addEventListener('pointerdown', function (e) {
    if (reduce.matches || !row.offsetWidth) return;
    if (e.button !== undefined && e.button !== 0) return;
    /* the browser's own link drag is refused by the row's dragstart handler and
       by draggable="false" on the links, so the click underneath still lands */
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, active: false, geo: null };
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.active) {
      /* clearly sideways or nothing at all: a vertical pull belongs to the page */
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
      if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      drag.active = true;
      var startLink = hovered || currentPage() || slots()[0];
      drag.geo = startLink ? geo(startLink) : pillNow();
      if (tween) { tween.kill(); tween = null; }
      if (window.gsap) window.gsap.set(blob, drag.geo);
      blob.classList.add('is-on');
      shown = true;
      row.classList.add('is-drag');
    }
    var r = rowBox(), w = drag.geo.w;
    var x = Math.min(Math.max(e.clientX - r.left - w / 2, 0), Math.max(0, r.width - w));
    movePill(x, drag.geo.y);
  }, { passive: true });
  function endDrag(e, cancelled) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    var was = drag.active, px = e ? e.clientX : 0, py = e ? e.clientY : 0;
    drag = null;
    row.classList.remove('is-drag');
    if (!was) return;
    /* the click that follows a drag is the drag's, not a navigation */
    swallowClick = true;
    window.setTimeout(function () { swallowClick = false; }, 460);
    if (cancelled) { rest(true); return; }
    var nearest = nearestLink(px);
    var under = linkUnder(px, py);
    if (nearest) {
      hovered = nearest;
      apply(geo(nearest), true);
    }
    /* let go over an item: that item, and the page turns once the pill is there */
    if (under) turnTo(under);
  }
  window.addEventListener('pointerup', function (e) { endDrag(e, false); });
  window.addEventListener('pointercancel', function (e) { endDrag(e, true); });

  /* ---------------- one gesture: the pill, then the page ---------------- */
  function samePage(link) {
    var url;
    try { url = new URL(link.href, location.href); } catch (err) { return true; }
    return url.pathname === location.pathname && url.search === location.search;
  }
  function turnTo(link) {
    var href = link.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|https?:)/i.test(href)) return;
    if (samePage(link)) return;
    window.setTimeout(function () {
      if (typeof window.__prLeave === 'function') { window.__prLeave(href); return; }
      window.location.href = href;
    }, TURN);
  }
  row.addEventListener('click', function (e) {
    if (swallowClick) { e.preventDefault(); e.stopPropagation(); return; }
    var a = linkIn(e.target);
    if (!a) return;
    hovered = a;
    show(a, true);
    if (e.defaultPrevented) return;                       /* the sting already claimed it */
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button || a.target === '_blank') return;
    if (a.hasAttribute('download')) return;
    var href = a.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|https?:)/i.test(href)) return;
    if (samePage(a) || reduce.matches) return;            /* nothing to wait for */
    e.preventDefault();
    e.stopPropagation();
    turnTo(a);
  });

  window.addEventListener('resize', resnap);
  window.addEventListener('load', resnap);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(resnap);
  if (reduce.addEventListener) {
    reduce.addEventListener('change', function () { if (reduce.matches) hide(); else resnap(); });
  }
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    if (window.gsap) window.gsap.set(slots(), { clearProps: 'opacity,transform' });
    ready = true;
    resnap();
  });

  function whenCoverClear(fn) {
    var st = document.getElementById('sting');
    var tries = 0;
    (function wait() {
      var busy = st && (st.classList.contains('is-on') || st.classList.contains('is-handover'));
      if (busy && tries < 26) { tries++; window.setTimeout(wait, 120); return; }
      fn();
    })();
  }
  function entrance() {
    var h = document.documentElement;
    var arrived = h.classList.contains('pr-arrive') || h.classList.contains('pr-resolve') || h.classList.contains('pr-cover-on');
    if (!window.gsap || reduce.matches || arrived || !row.offsetWidth) {
      if (window.gsap) window.gsap.set(slots(), { clearProps: 'opacity,transform' });
      ready = true;
      resnap();
      return;
    }
    whenCoverClear(function () {
      window.gsap.from(slots(), {
        opacity: 0, x: -60, duration: .6, stagger: .1, ease: 'back.out(1.7)',
        onComplete: function () { ready = true; resnap(); }
      });
    });
  }
  entrance();
  /* the row is measured again once the late layout settles: fonts, the dropdown
     wrapper, the theme pill and a phone that has just been turned all move it */
  [200, 700, 1600, 2600].forEach(function (t) { window.setTimeout(resnap, t); });
})();

/* ============================================================================
   DESKTOP PASS, PART TWO  -  lightbox, arrival beat, motion pass.

   One IIFE, appended after the site's own motion layer. It reads the same two
   switches that layer reads: `?static` in the query string, and the system's
   Reduce Motion setting. Under either, every movement here is skipped and the
   page is left exactly as it paints; the lightbox still works, it just opens
   without a zoom.

   The motion patterns are the ready-made ones, not invented here:
     - Magnetic Button      (demos.gsap.com)  -> .btn, .resume-btn, .pill
     - MacOS Dock Effect    (demos.gsap.com)  -> the nav links
     - Scrubbed bento gallery (demos.gsap.com) -> the campaign gallery
   The demo pages are client-rendered, so these are written to the pattern in
   the site's own code rather than lifted from the demos.
   ========================================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var STATIC = /[?&]static\b/.test(location.search);
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduce = STATIC || reduceMQ.matches;
  var gsap = window.gsap, ST = window.ScrollTrigger;
  var canAnim = !!gsap && !reduce;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ==========================================================================
     1. LIGHTBOX
     Every image that is a piece of work opens larger. An image inside a link
     is left alone: that click already means something.
     ========================================================================== */
  var lb, lbImg, lbCap, lbClose, lbPrev, lbNext, lastFocus = null, lbOpen = false;
  var lbList = [], lbIndex = 0, lbSwiped = false;

  function build() {
    if (lb) return;
    lb = document.createElement('div');
    lb.className = 'lb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Image, larger');
    lb.innerHTML =
      '<figure class="lb-fig">' +
        '<img class="lb-img" alt="">' +
        '<figcaption class="lb-cap"></figcaption>' +
      '</figure>' +
      '<button class="lb-nav lb-prev" type="button" aria-label="Previous image">&#8249;</button>' +
      '<button class="lb-nav lb-next" type="button" aria-label="Next image">&#8250;</button>' +
      '<button class="lb-x" type="button" aria-label="Close the larger image">&#215;</button>' +
      '<span class="lb-hint">Esc closes &middot; arrows or a swipe for the next one</span>';
    document.body.appendChild(lb);
    lbImg = lb.querySelector('.lb-img');
    lbCap = lb.querySelector('.lb-cap');
    lbClose = lb.querySelector('.lb-x');
    lbPrev = lb.querySelector('.lb-prev');
    lbNext = lb.querySelector('.lb-next');

    lbClose.addEventListener('click', close);
    lbPrev.addEventListener('click', function () { step(-1); });
    /* a swipe must not start the browser's own image drag: that cancels the
       pointer stream and the swipe is lost */
    lbImg.setAttribute('draggable', 'false');
    lbImg.addEventListener('dragstart', function (e) { e.preventDefault(); });
    lbNext.addEventListener('click', function () { step(1); });
    lb.addEventListener('click', function (e) {
      /* a click on the scrim closes; a click on the picture never does, and the
         click a swipe leaves behind is the swipe's, not a request to close */
      if (lbSwiped) { e.preventDefault(); e.stopPropagation(); return; }
      if (e.target === lb) close();
    });
    /* a swipe moves through the set: a finger on a phone, a mouse drag on a desk */
    var sx = 0, sy = 0, tracking = false;
    lb.addEventListener('pointerdown', function (e) {
      if (e.target === lbPrev || e.target === lbNext || e.target === lbClose) return;
      tracking = true; sx = e.clientX; sy = e.clientY;
    });
    lb.addEventListener('pointerup', function (e) {
      if (!tracking) return;
      tracking = false;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
      lbSwiped = true;
      window.setTimeout(function () { lbSwiped = false; }, 420);
      step(dx < 0 ? 1 : -1);
    });
    lb.addEventListener('pointercancel', function () { tracking = false; });
    document.addEventListener('keydown', function (e) {
      if (!lbOpen) return;
      if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); close(); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); return; }
      if (e.key === 'Tab') {
        /* one control in here: keep focus on it */
        e.preventDefault(); lbClose.focus();
      }
    });
  }

  /* The caption belongs to the picture being shown, and to nothing else. A
     figure's own caption is used only when that figure holds one picture; a piece
     image has no caption of its own, so the card it sits in names it; the alt is
     the last resort. */
  function captionFor(img) {
    function clean(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
    var fig = img.closest('figure');
    var cap = fig && fig.querySelector('figcaption');
    if (cap && fig.querySelectorAll('img').length === 1) {
      /* the caption is two lines - the piece, then where it ran - so read the
         lines separately and join them, instead of running them together */
      var bits = [].slice.call(cap.children).map(clean).filter(Boolean);
      var own = bits.length ? bits.join('  ·  ') : clean(cap);
      if (own) return own;
    }
    var card = img.closest('.card, .piece, .gal-item');
    var cardCap = card && card.querySelector('.piece-cap');
    if (cardCap) {
      var parts = [clean(cardCap.querySelector('.piece-brand')),
                   clean(cardCap.querySelector('h3')),
                   clean(cardCap.querySelector('p'))].filter(Boolean);
      if (parts.length) return parts.join('  ·  ');
    }
    return img.getAttribute('alt') || '';
  }

  /* every picture the lightbox will open, in the order they sit on the page, so
     next and previous walk the set the reader can already see */
  function gallery() {
    var out = [], imgs = document.images;
    for (var i = 0; i < imgs.length; i++) { if (eligible(imgs[i])) out.push(imgs[i]); }
    return out;
  }
  function showImage(img) {
    var src = img.currentSrc || img.src;
    if (!src) return;
    lbImg.src = src;
    lbImg.alt = img.getAttribute('alt') || '';
    lbCap.textContent = captionFor(img);
  }
  function step(n) {
    if (!lbOpen || !lbList.length) return;
    lbIndex = (lbIndex + n + lbList.length) % lbList.length;
    showImage(lbList[lbIndex]);
    if (canAnim) gsap.fromTo(lbImg, { opacity: .3, scale: .985 }, { opacity: 1, scale: 1, duration: .3, ease: 'power2.out' });
  }

  function open(img) {
    build();
    var src = img.currentSrc || img.src;
    if (!src) return;
    lastFocus = img;
    lbList = gallery();
    lbIndex = lbList.indexOf(img);
    if (lbIndex < 0) { lbList = [img]; lbIndex = 0; }
    showImage(img);
    lb.classList.add('is-on');
    lbOpen = true;
    document.body.classList.add('lb-lock');
    if (window.__lenis && window.__lenis.stop) { try { window.__lenis.stop(); } catch (e) {} }
    lbClose.focus({ preventScroll: true });
    if (canAnim) {
      gsap.fromTo(lb, { opacity: 0 }, { opacity: 1, duration: .22, ease: 'power1.out' });
      gsap.fromTo(lbImg, { scale: .94, y: 10 }, { scale: 1, y: 0, duration: .42, ease: 'expo.out' });
    }
  }

  function close() {
    if (!lbOpen) return;
    lbOpen = false;
    lb.classList.remove('is-on');
    document.body.classList.remove('lb-lock');
    if (window.__lenis && window.__lenis.start) { try { window.__lenis.start(); } catch (e) {} }
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    lastFocus = null;
  }

  function eligible(img) {
    if (!img || !img.tagName || img.tagName !== 'IMG') return false;
    if (img.closest('.lb, header, .nav, .nav-who, .menu, .deck, .sting, .foot, .corner-portrait, .portrait-ring')) return false;
    if (img.closest('a')) return false;                 /* an existing link stays a link */
    if (img.closest('.foot, .skill-row, .resume-hero')) return false;
    /* the drifting rows carry a hidden copy of every card for the loop: those
       copies are not separate pictures and must not appear twice in the walk */
    if (img.closest('[aria-hidden="true"]')) return false;
    if (img.naturalWidth && img.naturalWidth < 160) return false;
    return true;
  }

  /* The drifting rows carry a hidden copy of every card so the strip can loop,
     and those copies are on screen about as often as the real cards. A copy is
     not a separate picture: a press on one opens the real picture it stands for,
     with that picture's caption and the same walk, so no card on the page looks
     alive and does nothing. */
  function realFor(img) {
    if (!img) return null;
    if (!img.closest('[aria-hidden="true"]')) return eligible(img) ? img : null;
    var src = img.currentSrc || img.src;
    if (!src) return null;
    var list = gallery();
    for (var i = 0; i < list.length; i++) {
      if ((list[i].currentSrc || list[i].src) === src) return list[i];
    }
    return null;
  }

  function markAll() {
    var imgs = document.images;
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      if (!eligible(img)) continue;
      var host = img.closest('.piece-media, .gal-item, figure') || img.parentElement;
      if (host && !host.classList.contains('lb-open')) host.classList.add('lb-open');
      if (!img.hasAttribute('tabindex')) {
        img.setAttribute('tabindex', '0');
        img.setAttribute('role', 'button');
        img.setAttribute('aria-label', 'Open this image larger: ' + (img.getAttribute('alt') || 'image'));
      }
    }
  }

  document.addEventListener('click', function (e) {
    var img = e.target.closest ? e.target.closest('img') : null;
    if (!img) return;
    var real = realFor(img);
    if (!real) return;
    e.preventDefault();
    e.stopPropagation();
    open(real);
  }, true);

  document.addEventListener('keydown', function (e) {
    if (lbOpen) return;
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var img = document.activeElement;
    if (!img || img.tagName !== 'IMG') return;
    var real = realFor(img);
    if (!real) return;
    e.preventDefault();
    open(real);
  });

  if (document.readyState === 'complete') markAll();
  else window.addEventListener('load', markAll);

  /* ==========================================================================
     2. ARRIVAL BEAT
     A short mark that plays as the page resolves out of the cover: an accent
     rule that draws across the top and the page's own name, then both leave.
     The variant is fixed per page, so each page arrives in its own way.
     ========================================================================== */
  function arrivalLabel() {
    var crumb = document.querySelector('.crumb');
    if (crumb) {
      var parts = crumb.textContent.split('/');
      var last = (parts[parts.length - 1] || '').trim();
      if (last) return last;
    }
    var t = (document.title || '').split(/[—-]/)[0];
    return t.trim();
  }

  function beat() {
    if (!canAnim) return;
    var label = arrivalLabel();
    if (!label) return;
    var key = location.pathname.replace(/[^a-z0-9]/gi, '') || 'home';
    var v = 0;
    for (var i = 0; i < key.length; i++) v = (v * 31 + key.charCodeAt(i)) % 3;

    var el = document.createElement('div');
    el.className = 'arrive';
    el.setAttribute('data-v', v);
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="arrive-in"><i></i><span></span></div>';
    el.querySelector('span').textContent = label;
    document.body.appendChild(el);

    var rule = el.querySelector('i'), word = el.querySelector('span');
    var tl = gsap.timeline({ onComplete: function () { if (el.parentNode) el.parentNode.removeChild(el); } });
    tl.to(rule, { scaleX: 1, duration: .5, ease: 'power2.inOut' }, 0)
      .to(word, { opacity: 1, duration: .3, ease: 'power2.out' }, .1)
      .to(word, { opacity: 0, duration: .28, ease: 'power1.in' }, .66)
      .to(rule, { opacity: 0, duration: .42, ease: 'power1.in' }, .7);
  }

  function whenSettled(fn) {
    var fired = false;
    function once() { if (!fired) { fired = true; fn(); } }
    var arriving = root.classList.contains('pr-arrive') ||
                   root.classList.contains('pr-resolve') ||
                   root.classList.contains('pr-cover-on');
    if (!arriving) { window.setTimeout(once, 140); return; }
    var mo = new MutationObserver(function () {
      if (root.classList.contains('pr-settle') || !root.classList.contains('pr-arrive')) {
        mo.disconnect();
        window.setTimeout(once, 120);
      }
    });
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
    window.setTimeout(function () { mo.disconnect(); once(); }, 1800);
  }

  if (!reduce) {
    if (document.readyState === 'complete') whenSettled(beat);
    else window.addEventListener('load', function () { whenSettled(beat); });
  }

  /* ==========================================================================
     3. THE QUIET LIGHT IN A WIDE SECTION
     The space either side of a section is deliberate, so something lives in
     it: a soft ember that drifts a little as the section passes. It is not a
     shape over the content - it sits behind it, under the text.
     ========================================================================== */
  function ambient() {
    var secs = document.querySelectorAll('main > .sec');
    for (var i = 0; i < secs.length; i++) {
      var sec = secs[i];
      if (sec.classList.contains('cta') || sec.querySelector('.sec-amb')) continue;
      if (sec.classList.contains('hello-sec')) continue;
      var orb = document.createElement('i');
      orb.className = 'sec-amb' + (i % 2 ? ' alt' : '');
      orb.setAttribute('aria-hidden', 'true');
      sec.appendChild(orb);
      if (canAnim && ST) {
        gsap.fromTo(orb, { yPercent: -7 }, {
          yPercent: 7, ease: 'none',
          scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true }
        });
      }
    }
  }

  /* ==========================================================================
     4. MAGNETIC BUTTON  (demos.gsap.com)
     The button leans a few pixels toward the pointer and lets go when it
     leaves. Nothing moves unless there is a real pointer.
     ========================================================================== */
  function magnetic() {
    if (!canAnim || !fine) return;
    var els = document.querySelectorAll('.btn, .resume-btn, .pill');
    for (var i = 0; i < els.length; i++) {
      (function (el) {
        var strength = 0.28, max = 9;
        var xTo = gsap.quickTo(el, 'x', { duration: .45, ease: 'power3.out' });
        var yTo = gsap.quickTo(el, 'y', { duration: .45, ease: 'power3.out' });
        el.addEventListener('pointermove', function (e) {
          var r = el.getBoundingClientRect();
          var dx = (e.clientX - (r.left + r.width / 2)) * strength;
          var dy = (e.clientY - (r.top + r.height / 2)) * strength;
          xTo(Math.max(-max, Math.min(max, dx)));
          yTo(Math.max(-max, Math.min(max, dy)));
        });
        el.addEventListener('pointerleave', function () { xTo(0); yTo(0); });
      })(els[i]);
    }
  }

  /* ==========================================================================
     5. DOCK  (MacOS Dock Effect, demos.gsap.com)
     The nav links grow a touch as the pointer passes over them, the way a
     dock does, and settle back when it leaves the row.
     ========================================================================== */
  /* The hover zoom is a transform, and the parallax already writes an inline
     transform on the same images, so the CSS :hover rule could never win. The
     zoom is driven here on the same element: one transform, both effects. */
  function filmZoom() {
    if (!canAnim || filmZoom.done) return;
    filmZoom.done = true;
    /* listened for on the document, not per card: the drifting rows carry copies
       of every card, and a copy made after this runs has no listener of its own */
    var over = null;
    function zoom(el, v) {
      var img = el && el.querySelector ? el.querySelector('.piece-media img') : null;
      if (!img) return;
      gsap.to(img, { scale: v, duration: .9, ease: 'power2.out', overwrite: 'auto' });
    }
    document.addEventListener('pointerover', function (e) {
      var card = e.target.closest ? e.target.closest('.card') : null;
      if (!card || card === over) return;
      if (over) zoom(over, 1);
      over = card;
      zoom(card, 1.06);
    }, { passive: true });
    document.addEventListener('pointerout', function (e) {
      var card = e.target.closest ? e.target.closest('.card') : null;
      if (!card || card !== over) return;
      var to = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest('.card') : null;
      if (to === card) return;
      zoom(card, 1);
      over = null;
    }, { passive: true });
  }

  function dock() {
    if (!canAnim || !fine) return;
    var row = document.querySelector('.nav-links');
    if (!row) return;
    var links = [].slice.call(row.querySelectorAll('a'));
    if (!links.length) return;
    /* quickTo on 'scale' never settled into a tween of its own, and GSAP logged a
       reset warning for every link it was made for. The grow is a plain tween,
       fired only when the number actually changes. */
    var held = links.map(function () { return 1; });
    var setters = links.map(function (a, i) {
      return function (v) {
        var s2 = Math.round(v * 1000) / 1000;
        if (s2 === held[i]) return;
        held[i] = s2;
        gsap.to(a, { scale: s2, duration: .3, ease: 'power2.out', overwrite: 'auto' });
      };
    });
    links.forEach(function (a) { a.style.transformOrigin = '50% 100%'; });
    row.addEventListener('pointermove', function (e) {
      links.forEach(function (a, i) {
        var r = a.getBoundingClientRect();
        var d = Math.abs(e.clientX - (r.left + r.width / 2));
        var s = 1 + 0.1 * Math.exp(-d / 110);
        setters[i](s);
      });
    });
    row.addEventListener('pointerleave', function () {
      setters.forEach(function (s) { s(1); });
    });
  }

  /* ==========================================================================
     6. SCRUBBED GALLERY  (Scrubbed bento gallery, demos.gsap.com)
     The campaign creatives settle as the page scrolls past them, so the row
     reads as one moving surface rather than eleven stills.
     ========================================================================== */
  function scrubGallery() {
    if (!canAnim || !ST) return;
    var items = document.querySelectorAll('.gal-item');
    if (!items.length) return;
    for (var i = 0; i < items.length; i++) {
      var img = items[i].querySelector('img');
      if (!img) continue;
      gsap.fromTo(img, { scale: 1.08 }, {
        scale: 1, ease: 'none',
        scrollTrigger: { trigger: items[i], start: 'top bottom', end: 'center center', scrub: .6 }
      });
    }
  }

  function start() {
    ambient();
    magnetic();
    dock();
    filmZoom();
    scrubGallery();
    if (ST) ST.refresh();
  }

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);

  /* a resize can change which layout is in force: put the ambience back */
  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () { if (ST) ST.refresh(); }, 220);
  });
})();

/* ---- rows a mouse can drag ------------------------------------------------
   A finger already scrolls these rows. A mouse does not: pressing on a card
   starts the browser's own image drag, which cancels the pointer stream and
   leaves the row exactly where it was. The press is claimed here, the row
   follows the pointer, and a release that never moved is left to the click
   underneath. Touch is not touched: the row scrolls itself there. */
(function () {
  'use strict';
  var rows = document.querySelectorAll('.film-row, .gal, .brand-row');
  function wire(row) {
    row.addEventListener('dragstart', function (e) { e.preventDefault(); });
    var imgs = row.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) imgs[i].setAttribute('draggable', 'false');
    var down = false, id = null, startX = 0, startLeft = 0, moved = 0;
    row.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || (e.button !== undefined && e.button !== 0)) return;
      down = true; id = e.pointerId; startX = e.clientX; startLeft = row.scrollLeft; moved = 0;
      /* no preventDefault here: it cancels the click that follows, and the picture
         under the press has to stay openable. The browser's own image drag is
         refused by the dragstart handler and by draggable="false" instead. */
      row.classList.add('is-dragging');
    });
    /* the pointer is followed on the window, never captured by the row: a capture
       retargets the click that follows to the row, and the picture under it stops
       opening in the lightbox */
    window.addEventListener('pointermove', function (e) {
      if (!down || e.pointerId !== id) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > moved) moved = Math.abs(dx);
      row.scrollLeft = startLeft - dx;
    }, { passive: true });
    function up(e) {
      if (!down || (e && e.pointerId !== id)) return;
      down = false;
      row.classList.remove('is-dragging');
      if (moved > 6) {
        var kill = function (ev) { ev.preventDefault(); ev.stopPropagation(); };
        row.addEventListener('click', kill, true);
        window.setTimeout(function () { row.removeEventListener('click', kill, true); }, 0);
      }
    }
    row.addEventListener('pointerup', up);
    row.addEventListener('pointercancel', up);
  }
  for (var i = 0; i < rows.length; i++) wire(rows[i]);
})();

/* ---- the brands strip -----------------------------------------------------
   One set of names, never a copy: the strip drifts only while the names are
   wider than the row, and it turns round at each end instead of looping, so a
   name can never be on screen twice. Where the whole set fits, it sits still
   and the pause control goes away, because there is nothing to pause. It is one
   component, wired here for every strip on the page. */
(function () {
  'use strict';
  var SPEED = 34;                 /* px per second: slow enough to read a name */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  function wire(row) {
    if (!row || row.getAttribute('data-brand-wired') === '1') return;
    row.setAttribute('data-brand-wired', '1');
    var scope = row.closest('.sec') || row.parentNode;
    var btn = scope.querySelector('[data-brand-toggle]');
    var paused = false, raf = null, last = 0, dir = 1, idle = null;

    function maxScroll() { return Math.max(0, row.scrollWidth - row.clientWidth); }
    function overflowing() { return maxScroll() > 4; }
    function stop() { if (raf) { window.cancelAnimationFrame(raf); raf = null; } last = 0; }
    function frame(ts) {
      raf = null;
      if (paused || reduce.matches || !overflowing()) return;
      if (!last) last = ts;
      var dt = Math.min(0.1, (ts - last) / 1000);
      last = ts;
      var max = maxScroll();
      var x = row.scrollLeft + dir * SPEED * dt;
      if (x >= max) { x = max; dir = -1; }
      if (x <= 0) { x = 0; dir = 1; }
      row.scrollLeft = x;
      raf = window.requestAnimationFrame(frame);
    }
    function start() { if (raf) return; last = 0; raf = window.requestAnimationFrame(frame); }
    function sync() {
      var over = overflowing();
      row.classList.toggle('is-static', !over);
      if (btn) {
        btn.style.display = over ? '' : 'none';
        btn.textContent = paused ? 'Play' : 'Pause';
        btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
      }
      if (!over) { stop(); row.scrollLeft = 0; return; }
      if (paused || reduce.matches) { stop(); return; }
      start();
    }
    if (btn) {
      btn.addEventListener('click', function () {
        paused = !paused;
        sync();
      });
    }
    /* a hand on the strip stops it, and it picks up again a moment after release */
    ['pointerdown', 'touchstart'].forEach(function (ev) {
      row.addEventListener(ev, function () { stop(); window.clearTimeout(idle); }, { passive: true });
    });
    ['pointerup', 'pointercancel', 'touchend'].forEach(function (ev) {
      row.addEventListener(ev, function () {
        window.clearTimeout(idle);
        idle = window.setTimeout(sync, 1600);
      }, { passive: true });
    });
    window.addEventListener('resize', sync);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(sync);
    window.setTimeout(sync, 300);
    sync();
  }

  var rows = document.querySelectorAll('.brand-row');
  for (var i = 0; i < rows.length; i++) wire(rows[i]);
})();
