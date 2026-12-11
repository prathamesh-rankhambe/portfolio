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
    if (window.PRStingSound) { try { window.PRStingSound(); } catch (e) {} }
    if (!inPlace) {
      var pre = document.createElement('link');
      pre.rel = 'prefetch'; pre.href = href;
      document.head.appendChild(pre);
    }
    /* The beats all land by about 1.35s, the lockup holds still for a beat, and
       the handover is a dissolve: roughly two seconds from click to the next page. */
    var HOLD_END = 1600, done = false, timers = [];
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
      try { sessionStorage.removeItem('pr-intro'); sessionStorage.removeItem('pr-sting'); } catch (err) {}
      if (!samePage) return;
      e.preventDefault();
      try { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); } catch (err) { window.scrollTo(0, 0); }
      if (sting && !reduce) {
        window.setTimeout(function () { playSting(null, true); }, 40);
      }
      try { sessionStorage.setItem('pr-intro', '1'); sessionStorage.setItem('pr-sting', '1'); } catch (err) {}
      return;
    }
    if (!samePage) return;
    e.preventDefault();
    try { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); } catch (err) { window.scrollTo(0, 0); }
  }, true);

  /* ---------------- the intro, once per session, on the first load ---------------- */
  /* He set this rule himself: the first load of a session opens with the intro and
     that intro is the one thing allowed to bring the sound on. Every load after it
     in the same tab opens straight onto the page, and no tap can bring it back. */
  (function introOnce() {
    try { if (sessionStorage.getItem('pr-intro') === '1') return; } catch (e) { return; }
    /* the mark is spent only when the intro can actually play: a device asking for
       reduced motion, or a page without the mark, must not burn the one intro a
       fresh session gets */
    if (!sting || reduce) return;
    try {
      sessionStorage.setItem('pr-intro', '1');
      sessionStorage.setItem('pr-sting', '1');
    } catch (e) {}
    window.setTimeout(function () { playSting(null, true); }, 80);
  })();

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
        var pile = cards.map(function (c) {
          var sx = parseFloat(c.style.getPropertyValue('--sx')) || 0;
          var sy = parseFloat(c.style.getPropertyValue('--sy')) || 0;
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
        cards.forEach(function (c) { c.classList.remove('is-nudge'); });
        ORDER.forEach(function (i) {
          var c = cards[i], to = cells[i];
          var squat = SQUAT[i];
          var dur = (squat === undefined) ? DUR : LONG;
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
   when the pointer leaves the row. Every position is measured against the row of
   links itself, so the nav's own padding, the gaps between links and a late font
   cannot throw it off; a resize re-places it instead of sliding it from a stale
   spot. The links are read fresh on every move, because the Skills item gets a
   dropdown wrapped around it later in the page's life.

   The entrance: the links arrive one after another on the first page of a visit,
   left to right, and the blob settles in after them. It does not run again when
   the page arrived from another page of this site (the cover is already up), and
   a page restored from the browser cache is left exactly as it was. Under
   reduced motion neither happens: the links are simply there. */
(function () {
  var row = document.querySelector('.nav-links');
  if (!row) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!row.querySelectorAll('a').length) return;

  var blob = document.createElement('span');
  blob.className = 'nav-blob';
  blob.setAttribute('aria-hidden', 'true');
  row.insertBefore(blob, row.firstChild);

  var hovered = null, shown = false, ready = false;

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

  /* the pill is a little wider and a little taller than the word it sits under */
  /* measured against the row's own box rather than offsetLeft, because the
     Skills item sits inside a wrapper of its own and reports its offsets against
     that wrapper, not against the row */
  function geo(link) {
    var r = row.getBoundingClientRect(), l = link.getBoundingClientRect();
    return { x: l.left - r.left - 8, y: l.top - r.top - 4,
             w: l.width + 16, h: l.height + 8 };
  }
  function apply(g) {
    if (window.gsap) { window.gsap.set(blob, { x: g.x, y: g.y, width: g.w, height: g.h }); return; }
    blob.style.transform = 'translate(' + g.x + 'px,' + g.y + 'px)';
    blob.style.width = g.w + 'px';
    blob.style.height = g.h + 'px';
  }
  function hide() { blob.classList.remove('is-on'); shown = false; }
  function show(link, animate) {
    if (!link || reduce.matches || !row.offsetWidth) { hide(); return; }
    var g = geo(link);
    if (!shown || !animate || !window.gsap) apply(g);
    else window.gsap.to(blob, { x: g.x, y: g.y, width: g.w, height: g.h, duration: .4, ease: 'power2.out' });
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
    var a = linkIn(e.target);
    if (!a || a === hovered) return;
    hovered = a;
    show(a, true);
  });
  row.addEventListener('pointerleave', function () { hovered = null; rest(true); });
  row.addEventListener('focusin', function (e) {
    var a = linkIn(e.target);
    if (a) { hovered = a; show(a, true); }
  });
  row.addEventListener('focusout', function (e) {
    if (!row.contains(e.relatedTarget)) { hovered = null; rest(true); }
  });
  /* the click is the one that has to stick: it slides the pill onto the item and
     leaves it there while the next page takes over */
  row.addEventListener('click', function (e) {
    var a = linkIn(e.target);
    if (!a) return;
    hovered = a;
    show(a, true);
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
