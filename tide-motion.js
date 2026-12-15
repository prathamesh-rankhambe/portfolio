/* tide-motion.js — the swarm build, home page only.

   The finished page is what a visitor lands on. Above it, on a first visit of a
   session, an overlay plays the page being built: a blank canvas, cursors that
   gather round his mark and fan out, boxes dragged out with a crosshair and a
   live size badge, borders drawn with a pen, headlines and labels typed with a
   caret, ruler guides dragged in, cards and chips placed, then the cursors flock
   and Go live clears the overlay to the real page.

   It runs on its own clock. It is never tied to the scroll position, and the
   page underneath does not move while it plays. Skip is on screen from the first
   frame and ends the overlay at once. A repeat visit in the same session, a
   reader who asked for less motion, or no script at all gets the finished page
   with no overlay. The pointer keeps its own live treatment throughout. */
(function () {
  var doc = document, root = doc.documentElement, body = doc.body;
  if (!doc.getElementById('areas')) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  var narrow = window.matchMedia('(max-width: 900px)');
  var STATIC = /[?&]static\b/.test(location.search);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeBack(t) { var c1 = 1.24, c3 = c1 + 1, u = t - 1; return 1 + c3 * u * u * u + c1 * u * u; }

  var hero = doc.querySelector('.hero-stage');
  var cards = [].slice.call(doc.querySelectorAll('#areas .deck-card'));
  var secs = [].slice.call(doc.querySelectorAll('.hero, .sec'));

  /* ---------------- the live part: pointer, tilt, glow ----------------
     Untouched by the overlay: it sits under the build and takes over the moment
     the overlay clears. */
  var running = false, lastY = window.pageYOffset || 0, tilt = 0, tiltTo = 0;
  var px = 0, py = 0, tx = 0, ty = 0;
  var mx = -100, my = -100, cx = -100, cy = -100, cursorOn = false;
  var cur = null;

  function tick() {
    var y = window.pageYOffset || 0, dy = y - lastY, i;
    lastY = y;
    tiltTo = clamp(-dy * 0.05, -2.6, 2.6);
    px += (tx - px) * 0.07; py += (ty - py) * 0.07;
    root.style.setProperty('--px', px.toFixed(3));
    root.style.setProperty('--py', py.toFixed(3));
    tilt += (tiltTo - tilt) * 0.14; tiltTo *= 0.88;
    for (i = 0; i < secs.length; i++) secs[i].style.setProperty('--vt', tilt.toFixed(3) + 'deg');
    var busy = false, o;
    for (i = 0; i < cards.length; i++) {
      o = cards[i];
      if (o._tx == null) continue;
      o._x += (o._tx - o._x) * 0.13; o._y += (o._ty - o._y) * 0.13;
      if (Math.abs(o._tx - o._x) > 0.02 || Math.abs(o._ty - o._y) > 0.02) busy = true;
      o.style.setProperty('--t-ry', o._x.toFixed(2) + 'deg');
      o.style.setProperty('--t-rx', o._y.toFixed(2) + 'deg');
    }
    if (cur && !swarmOn) {
      cx += (mx - cx) * 0.17; cy += (my - cy) * 0.17;
      if (Math.abs(mx - cx) > 0.1 || Math.abs(my - cy) > 0.1) busy = true;
      cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
    }
    var still = Math.abs(tilt) < 0.02 && Math.abs(tiltTo) < 0.02 &&
      Math.abs(tx - px) < 0.001 && Math.abs(ty - py) < 0.001 && !busy;
    if (still) { running = false; } else { window.requestAnimationFrame(tick); }
  }
  function kick() { if (!running) { running = true; window.requestAnimationFrame(tick); } }

  function livePointer() {
    if (!fine.matches || narrow.matches || cur) return;
    cur = doc.createElement('div');
    cur.className = 'tide-cursor';
    cur.setAttribute('aria-hidden', 'true');
    body.appendChild(cur);
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (!cursorOn) { cursorOn = true; cx = mx; cy = my; cur.classList.add('is-on'); }
      kick();
    }, { passive: true });
    doc.addEventListener('pointerover', function (e) {
      var t = e.target;
      cur.classList.toggle('is-hot', !!(t.closest && t.closest('a,button,.deck-card,.pill,.btn')));
    }, { passive: true });
    if (hero) {
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        tx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
        ty = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
        kick();
      }, { passive: true });
      hero.addEventListener('pointerleave', function () { tx = 0; ty = 0; kick(); });
    }
    for (var c = 0; c < cards.length; c++) (function (o) {
      o._x = 0; o._y = 0; o._tx = 0; o._ty = 0;
      o.addEventListener('pointermove', function (e) {
        var r = o.getBoundingClientRect();
        var nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
        o._tx = (nx - 0.5) * 9; o._ty = (0.5 - ny) * 9;
        o.style.setProperty('--mx', (nx * 100).toFixed(1) + '%');
        o.style.setProperty('--my', (ny * 100).toFixed(1) + '%');
        kick();
      }, { passive: true });
      o.addEventListener('pointerleave', function () {
        o._tx = 0; o._ty = 0; kick();
        o.style.setProperty('--mx', '50%'); o.style.setProperty('--my', '50%');
      });
    })(cards[c]);
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick);
    kick();
  }

  /* ---------------- the touch indicator: a phone has no pointer ----------------
     Under 900px only, the same breakpoint the phone treatment uses. One dot that
     appears where a finger lands, follows it while it drags, and leaves a single
     ripple on a tap. It never calls preventDefault, so the page still scrolls,
     and it is one element, so nothing trails. It lives outside the overlay's
     lifetime: it is on screen during the build and still there afterwards. */
  var touchDot = null;
  function touchPointer() {
    if (!narrow.matches || touchDot) return;
    touchDot = doc.createElement('div');
    touchDot.className = 'touch-dot';
    touchDot.setAttribute('aria-hidden', 'true');
    var ring = doc.createElement('div');
    ring.className = 'touch-ring';
    ring.setAttribute('aria-hidden', 'true');
    body.appendChild(touchDot);
    body.appendChild(ring);
    var hideT = 0;

    function show(x, y, drag) {
      touchDot.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      touchDot.classList.add('is-on');
      touchDot.classList.toggle('is-drag', !!drag);
      window.clearTimeout(hideT);
    }
    function release() {
      touchDot.classList.remove('is-drag');
      window.clearTimeout(hideT);
      hideT = window.setTimeout(function () { touchDot.classList.remove('is-on'); }, 1400);
    }
    function ripple(x, y) {
      ring.style.left = x + 'px';
      ring.style.top = y + 'px';
      ring.classList.remove('is-on');
      void ring.offsetWidth;
      ring.classList.add('is-on');
    }

    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      show(e.clientX, e.clientY, false);
      ripple(e.clientX, e.clientY);
    }, { passive: true });
    document.addEventListener('touchmove', function (e) {
      var t = e.touches && e.touches[0];
      if (!t) return;
      show(t.clientX, t.clientY, true);
    }, { passive: true });
    document.addEventListener('touchend', release, { passive: true });
    document.addEventListener('touchcancel', release, { passive: true });
  }

  /* ---------------- measuring the finished page ---------------- */
  var vw = 0, vh = 0, docH = 0;

  function rectOf(el) {
    var r = el.getBoundingClientRect();
    return { x: Math.round(r.left), y: Math.round(r.top + (window.pageYOffset || 0)), w: Math.round(r.width), h: Math.round(r.height) };
  }

  function styleOf(el) {
    var cs = window.getComputedStyle(el);
    return {
      ff: cs.fontFamily, fs: cs.fontSize, fw: cs.fontWeight, lh: cs.lineHeight,
      ls: cs.letterSpacing, tt: cs.textTransform, col: cs.color, ta: cs.textAlign
    };
  }

  /* the text an element actually shows, split so an accent word keeps its colour */
  function segsOf(el) {
    var segs = [];
    (function walk(node, accent) {
      for (var i = 0; i < node.childNodes.length; i++) {
        var n = node.childNodes[i];
        if (n.nodeType === 3) {
          var t = n.nodeValue.replace(/\s+/g, ' ');
          if (t) segs.push({ t: t, accent: accent });
        } else if (n.nodeType === 1) {
          if (n.tagName === 'BR') { segs.push({ t: '\n', accent: accent }); continue; }
          var cls = n.className && typeof n.className === 'string' ? n.className : '';
          var disp = window.getComputedStyle(n).display;
          if (disp === 'block' || disp === 'flex' || disp === 'grid') segs.push({ t: '\n', accent: accent });
          walk(n, accent || cls.indexOf('lime') >= 0 || n.tagName === 'B');
          if (disp === 'block' || disp === 'flex' || disp === 'grid') segs.push({ t: '\n', accent: accent });
        }
      }
    })(el, false);
    /* drop the indentation whitespace the markup leaves between elements */
    segs = segs.filter(function (s) { return s.t === '\n' || s.t.trim().length; });
    /* tidy the breaks: none at the edges, never two in a row */
    var clean = [], w, sg, prev;
    for (w = 0; w < segs.length; w++) {
      sg = segs[w];
      if (!sg.t) continue;
      if (sg.t === '\n') {
        if (!clean.length) continue;
        prev = clean[clean.length - 1];
        if (prev.t.slice(-1) === '\n') continue;
      }
      clean.push(sg);
    }
    while (clean.length && clean[clean.length - 1].t === '\n') clean.pop();
    segs = clean;
    /* a boundary with no whitespace either side still needs one */
    for (var q = 1; q < segs.length; q++) {
      var a = segs[q - 1], b = segs[q];
      if (a.t.slice(-1) !== ' ' && a.t.slice(-1) !== '\n' && b.t.charAt(0) !== ' ' && b.t.charAt(0) !== '\n') a.t += ' ';
    }
    var joined = segs.map(function (s) { return s.t; }).join('').replace(/\s+/g, ' ').trim();
    if (!joined) return null;
    /* trim the edges of the first and last segment */
    var first = segs[0], last = segs[segs.length - 1];
    first.t = first.t.replace(/^\s+/, '');
    last.t = last.t.replace(/\s+$/, '');
    return segs.filter(function (s) { return s.t.length; });
  }

  /* ---------------- the overlay: units, cursors, guides ---------------- */
  var swarmOn = false;
  var sw = null, stage = null, grid = null, liveEl = null;
  var units = [], cursorEls = [], guideEls = [], xh = null, xv = null;
  var T = { t: 0, playing: false, ended: false, raf: 0, t0: 0 };
  var PLAN = null;
  /* ---------------- the plan: what gets built, in what order ---------------- */
  function U(kind, el, opt) {
    if (!el) return null;
    var r = rectOf(el);
    if (r.w < 2 || r.h < 2) return null;
    var o = opt || {};
    var u = {
      kind: kind, role: o.role || kind, rect: r, label: o.label || '',
      group: o.group || '', fill: o.fill || null, el: el, card: o.card, artSrc: o.art || null,
      segs: null, style: null, chars: 0, t0: 0, dur: 0, drag: 0, pen: 0
    };
    if (kind === 'text' || kind === 'chip') {
      u.segs = segsOf(el);
      if (!u.segs || !u.segs.length) return null;
      u.style = styleOf(el);
      if (kind === 'chip') {
        var cs = window.getComputedStyle(el);
        u.paint = { bg: cs.backgroundColor, img: cs.backgroundImage };
      }
      u.chars = u.segs.reduce(function (n, s) { return n + s.t.length; }, 0);
      if (!u.chars) return null;
    }
    return u;
  }

  function planUnits() {
    var P = [], i;
    function add(u) { if (u) P.push(u); }

    /* the bar across the top */
    add(U('frame', doc.querySelector('.nav'), { label: 'nav', group: 'nav' }));
    add(U('text', doc.querySelector('.nav-who .who-name'), { group: 'nav.who' }));
    [].forEach.call(doc.querySelectorAll('.nav-links a'), function (a) {
      var cs = window.getComputedStyle(a), r = a.getBoundingClientRect();
      if (cs.visibility === 'hidden' || cs.display === 'none' || r.width < 4 || r.top > 60) return;
      add(U('text', a, { group: 'nav.links' }));
    });
    add(U('chip', doc.querySelector('.nav-right .pill'), { group: 'nav.chip' }));
    add(U('frame', doc.querySelector('.nav-right .theme'), { label: 'theme', group: 'nav.theme' }));

    /* the hero */
    add(U('text', doc.querySelector('.hero-eyebrow'), { group: 'hero.eyebrow' }));
    add(U('text', doc.querySelector('.hero h1'), { group: 'hero.h1', label: 'h1' }));
    add(U('text', doc.querySelector('.hero-hello'), { group: 'hero.hello' }));
    add(U('text', doc.querySelector('.hero-sub'), { group: 'hero.sub' }));
    add(U('text', doc.querySelector('.hero-contact'), { group: 'hero.contact' }));
    [].forEach.call(doc.querySelectorAll('.hero-cta .btn'), function (b) {
      add(U('chip', b, { group: 'hero.cta' }));
    });
    [].forEach.call(doc.querySelectorAll('.hero-proof > div'), function (d) {
      add(U('text', d, { group: 'hero.proof' }));
    });

    /* the tools row */
    add(U('frame', doc.querySelector('.tide-ticker'), { label: 'tools', group: 'ticker' }));
    [].forEach.call(doc.querySelectorAll('.tide-ticker .track em'), function (em, n) {
      if (n < 7) add(U('chip', em, { group: 'ticker.chips' }));
    });

    /* the areas section: ten cards, each one dragged out, filled and labelled */
    add(U('text', doc.querySelector('#areas .sec-head .label'), { group: 'areas.head' }));
    [].forEach.call(cards, function (c, n) {
      var num = (n + 1 < 10 ? '0' : '') + (n + 1);
      add(U('frame', c, { label: 'card ' + num, group: 'cards', role: 'frame', card: n }));
      add(U('media', c.querySelector('.deck-media'), { group: 'card.' + n, role: 'media', card: n, fill: 'panel', art: c.querySelector('.deck-media .art') }));
      add(U('text', c.querySelector('.deck-name'), { group: 'card.' + n, role: 'name', card: n }));
      add(U('text', c.querySelector('.deck-line'), { group: 'card.' + n, role: 'line', card: n }));
    });

    /* the say-hello block */
    add(U('frame', doc.querySelector('.hello-card'), { label: 'contact', group: 'hello' }));
    add(U('text', doc.querySelector('.hello-card h2'), { group: 'hello.h2' }));
    add(U('text', doc.querySelector('.hello-card .lede'), { group: 'hello.lede' }));
    [].forEach.call(doc.querySelectorAll('.sayhi-field'), function (f) {
      var lab = f.querySelector('span');
      add(U('frame', f, { group: 'hello.fields' }));
      add(U('text', lab, { group: 'hello.fieldtext' }));
      var inp = f.querySelector('input,textarea');
      if (inp) add(U('text', inp, { group: 'hello.fieldtext', placeholder: inp.getAttribute('placeholder') }));
    });
    [].forEach.call(doc.querySelectorAll('.sayhi-actions .btn'), function (b) {
      add(U('chip', b, { group: 'hello.actions' }));
    });

    /* the foot */
    add(U('frame', doc.querySelector('.foot'), { label: 'footer', group: 'foot' }));
    [].forEach.call(doc.querySelectorAll('.foot .resume-btn, .foot .foot-home'), function (b) {
      add(U('chip', b, { group: 'foot.chips' }));
    });
    add(U('text', doc.querySelector('.foot-row + .foot-row span'), { group: 'foot.rows' }));
    return P;
  }

  /* one timing table for the whole programme, in milliseconds */
  var SCHED = {
    'nav':          [2200, 0, 1500],
    'nav.who':      [3150, 0, 900],
    'nav.links':    [3400, 170, 780],
    'nav.chip':     [4720, 0, 800],
    'nav.theme':    [4960, 0, 720],
    'hero.eyebrow': [5400, 0, 900],
    'hero.h1':      [6300, 0, 3400],
    'hero.hello':   [9900, 0, 1100],
    'hero.sub':     [10700, 0, 1500],
    'hero.contact': [11800, 0, 1000],
    'hero.cta':     [12400, 260, 820],
    'hero.proof':   [13300, 240, 1000],
    'ticker':       [15600, 0, 1400],
    'ticker.chips': [16000, 200, 820],
    'areas.head':   [18400, 0, 1400],
    'cards':        [19800, 980, 1500],
    'hello':        [34000, 0, 1500],
    'hello.h2':     [34400, 0, 1800],
    'hello.lede':   [35600, 0, 1400],
    'hello.fields': [36400, 280, 900],
    'hello.fieldtext': [36600, 240, 820],
    'hello.actions':[38600, 240, 820],
    'foot':         [40800, 0, 1200],
    'foot.chips':   [41400, 240, 820],
    'foot.rows':    [42000, 0, 1100]
  };

  function schedule(P) {
    var seen = {}, frames = {}, i, u;
    for (i = 0; i < P.length; i++) {
      u = P[i];
      var s = SCHED[u.group];
      if (!s) continue;
      var n = seen[u.group] || 0; seen[u.group] = n + 1;
      u.t0 = s[0] + s[1] * n;
      u.dur = s[2];
      if (u.role === 'frame' && u.group === 'cards') frames[u.card] = u.t0;
    }
    /* the pieces of each card land just behind their own frame */
    for (i = 0; i < P.length; i++) {
      u = P[i];
      if (u.group.indexOf('card.') !== 0) continue;
      var f = frames[u.card];
      if (f == null) continue;
      u.t0 = f + (u.role === 'media' ? 180 : u.role === 'name' ? 560 : 700);
      u.dur = u.role === 'media' ? 900 : 1100;
    }
    for (i = 0; i < P.length; i++) {
      u = P[i];
      if (!u.dur) { u.t0 = 0; u.dur = 900; }
      u.drag = u.kind === 'chip' ? clamp(u.dur * 0.42, 200, 520) : clamp(u.dur * 0.32, 220, 780);
      u.pen = clamp(u.dur * 0.2, 180, 520);
    }
    P.sort(function (a, b) { return a.t0 - b.t0; });
    return P;
  }

  /* ---------------- the overlay's own DOM ---------------- */
  function makeUnit(u, stageEl) {
    var d = doc.createElement('div');
    d.className = 'sw-u sw-' + u.kind;
    d.setAttribute('aria-hidden', 'true');
    d.style.left = u.rect.x + 'px';
    d.style.top = u.rect.y + 'px';
    d.style.width = u.rect.w + 'px';
    d.style.height = u.rect.h + 'px';

    if (u.kind === 'chip') d.classList.add('sw-pill');
    var drag = doc.createElement('div');
    drag.className = 'sw-drag' + (u.kind === 'chip' ? ' sw-drag-pill' : '');
    d.appendChild(drag);
    u.dragEl = drag;

    if (u.kind === 'chip') {
      var edge = doc.createElement('div');
      edge.className = 'sw-edge';
      d.appendChild(edge);
      u.edge = edge;
    } else {
      u.lines = [];
      ['t', 'r', 'b', 'l'].forEach(function (side) {
        var ln = doc.createElement('i');
        ln.className = 'sw-ln sw-' + side;
        d.appendChild(ln);
        u.lines.push(ln);
      });
    }

    if (u.artSrc) {
      var wrap = doc.createElement('div');
      wrap.className = 'sw-art';
      var art = u.artSrc.cloneNode(true);
      art.setAttribute('width', '100%');
      art.setAttribute('height', '100%');
      wrap.appendChild(art);
      d.appendChild(wrap);
      var aline = doc.createElement('div');
      aline.className = 'sw-art-line';
      d.appendChild(aline);
      u.artEl = wrap;
      u.artLine = aline;
    }

    if (u.kind === 'media' || u.kind === 'frame' || (u.kind === 'chip' && u.paint)) {
      var f = doc.createElement('div');
      f.className = 'sw-fill' + (u.fill ? ' ' + u.fill : '') + (u.kind === 'chip' ? ' sw-fill-pill' : '');
      if (u.paint) {
        if (u.paint.bg && u.paint.bg !== 'rgba(0, 0, 0, 0)') f.style.backgroundColor = u.paint.bg;
        if (u.paint.img && u.paint.img !== 'none') f.style.backgroundImage = u.paint.img;
      }
      d.appendChild(f);
      u.fillEl = f;
    }

    if (u.label) {
      var lab = doc.createElement('div');
      lab.className = 'sw-lab';
      lab.textContent = u.label;
      if (u.rect.y < 24) { lab.style.top = '4px'; lab.style.left = '6px'; }
      d.appendChild(lab);
      u.labEl = lab;
    }

    var size = doc.createElement('div');
    size.className = 'sw-size';
    d.appendChild(size);
    u.sizeEl = size;

    if (u.segs) {
      var t = doc.createElement('div');
      t.className = 'sw-txt';
      var st = u.style;
      t.style.fontFamily = st.ff; t.style.fontSize = st.fs; t.style.fontWeight = st.fw;
      t.style.lineHeight = st.lh; t.style.letterSpacing = st.ls; t.style.textTransform = st.tt;
      t.style.color = st.col; t.style.textAlign = st.ta;
      u.spans = [];
      for (var k = 0; k < u.segs.length; k++) {
        var sp = doc.createElement('span');
        if (u.segs[k].accent) sp.className = 'sw-accent';
        t.appendChild(sp);
        u.spans.push(sp);
      }
      var caret = doc.createElement('i');
      caret.className = 'sw-caret';
      t.appendChild(caret);
      u.caret = caret;
      d.appendChild(t);
      u.txtEl = t;
    }

    stageEl.appendChild(d);
    u.el = d;
    return u;
  }

  function buildOverlay() {
    vw = window.innerWidth; vh = window.innerHeight;
    docH = Math.max(body.scrollHeight, root.scrollHeight);

    sw = doc.createElement('div');
    sw.className = 'sw';
    sw.setAttribute('aria-hidden', 'true');

    grid = doc.createElement('div');
    grid.className = 'sw-grid';
    sw.appendChild(grid);

    stage = doc.createElement('div');
    stage.className = 'sw-stage';
    stage.style.height = docH + 'px';
    sw.appendChild(stage);

    units = schedule(planUnits());
    for (var i = 0; i < units.length; i++) makeUnit(units[i], stage);

    /* the two crosshair lines that follow a drag, and the ruler guides */
    xh = doc.createElement('div'); xh.className = 'sw-xh'; sw.appendChild(xh);
    xv = doc.createElement('div'); xv.className = 'sw-xv'; sw.appendChild(xv);
    for (var g = 0; g < 3; g++) {
      var gd = doc.createElement('div');
      gd.className = 'sw-guide sw-g' + g;
      sw.appendChild(gd);
      guideEls.push(gd);
    }

    /* Go live */
    liveEl = doc.createElement('div');
    liveEl.className = 'sw-live';
    liveEl.innerHTML = '<b>Go live</b><i></i>';
    sw.appendChild(liveEl);

    body.appendChild(sw);
    buildCursors();
    PLAN = buildCamera();
  }

  /* ---------------- the camera: it pans the page as the build moves down ---------------- */
  function buildCamera() {
    function topOf(sel, pad) {
      var el = doc.querySelector(sel);
      if (!el) return 0;
      return Math.max(0, Math.min(docH - vh, rectOf(el).y - (pad || 100)));
    }
    var areasY = topOf('#areas .sec-head', 110);
    var r1 = cards[0] ? Math.max(0, rectOf(cards[0]).y - 150) : areasY;
    var r2 = cards[3] ? Math.max(0, rectOf(cards[3]).y - 150) : r1;
    var r3 = cards[6] ? Math.max(0, rectOf(cards[6]).y - 150) : r2;
    var helloY = topOf('.hello-sec', 90);
    var footY = Math.max(0, docH - vh);
    return [
      { t: 0, y: 0, s: 1 },
      { t: 17000, y: 0, s: 1 },
      { t: 18400, y: areasY, s: 1 },
      { t: 22600, y: areasY, s: 1 },
      { t: 23600, y: r1, s: 1 },
      { t: 25600, y: r1, s: 1 },
      { t: 26600, y: r2, s: 1 },
      { t: 28600, y: r2, s: 1 },
      { t: 29600, y: r3, s: 1 },
      { t: 33000, y: r3, s: 1 },
      { t: 34200, y: helloY, s: 1 },
      { t: 39600, y: helloY, s: 1 },
      { t: 40600, y: footY, s: 1 },
      { t: 42600, y: footY, s: 1 },
      { t: 44600, y: 0, s: 0.93 },
      { t: 53200, y: 0, s: 1 }
    ];
  }

  function cameraAt(t) {
    var K = PLAN, i;
    if (!K) return { y: 0, s: 1 };
    if (t <= K[0].t) return { y: K[0].y, s: K[0].s };
    for (i = 1; i < K.length; i++) {
      if (t <= K[i].t) {
        var a = K[i - 1], b = K[i];
        var p = easeInOut(clamp((t - a.t) / Math.max(1, b.t - a.t), 0, 1));
        return { y: lerp(a.y, b.y, p), s: lerp(a.s, b.s, p) };
      }
    }
    var last = K[K.length - 1];
    return { y: last.y, s: last.s };
  }

  /* ---------------- the cursors ---------------- */
  var CURS = [];
  var FLOCK = 45600, GOLIVE = 49600, FADE = 53200, END = 54000;

  function buildCursors() {
    CURS = [];
    /* a phone gets the same cursors, fewer of them and smaller, so four hands
       can be seen working on a 390px canvas without swamping it */
    var N = narrow.matches ? 4 : 8;
    var mark = doc.querySelector('.nav-who');
    var mr = mark ? rectOf(mark) : { x: 52, y: 27, w: 153, h: 13 };
    var hub = { x: mr.x + mr.w * 0.5, y: mr.y + mr.h * 0.5 };
    for (var i = 0; i < N; i++) {
      var el = doc.createElement('div');
      el.className = 'sw-cur' + (narrow.matches ? ' sw-sm' : '');
      el.innerHTML = '<svg width="17" height="22" viewBox="0 0 17 22" aria-hidden="true">' +
        '<path d="M1.6 1.3 15 11.4 8.4 12.6 5.4 19.4Z" fill="#F5F1EA" stroke="#0A0908" stroke-width="1.2" stroke-linejoin="round"/></svg>' +
        '<b>' + (i + 1 < 10 ? '0' : '') + (i + 1) + '</b>';
      sw.appendChild(el);
      var ang = (i / N) * Math.PI * 2;
      CURS.push({
        el: el, jobs: [], segs: [],
        start: { x: hub.x + Math.cos(ang) * 26, y: hub.y + Math.sin(ang) * 18 },
        baseAng: ang, on: false, visible: false
      });
    }
    /* each cursor takes every Nth unit, in the order the units are built */
    var next = 0;
    for (var k = 0; k < units.length; k++) {
      var u = units[k], ci;
      if (u.card != null) ci = u.card % N;
      else { ci = next % N; next++; }
      CURS[ci].jobs.push(u);
    }
    for (var j = 0; j < CURS.length; j++) {
      var cu = CURS[j], prev = cu.start, prevT = 0;
      for (var q = 0; q < cu.jobs.length; q++) {
        var uu = cu.jobs[q];
        var a = { x: uu.rect.x + 8, y: uu.rect.y + 8 };
        var b = { x: uu.rect.x + uu.rect.w - 6, y: uu.rect.y + uu.rect.h - 6 };
        cu.segs.push({ t0: Math.max(prevT + 40, uu.t0 - 560), t1: uu.t0, a: prev, b: a, kind: 'move' });
        cu.segs.push({ t0: uu.t0, t1: uu.t0 + uu.drag, a: a, b: b, kind: 'drag' });
        prev = b; prevT = uu.t0 + uu.drag;
      }
    }
  }

  function cursorAt(cu, t) {
    var s = cu.segs, i;
    if (!s.length) return { x: cu.start.x, y: cu.start.y, drag: false };
    if (t < s[0].t0) return { x: cu.start.x, y: cu.start.y, drag: false, on: t > 200 };
    for (i = 0; i < s.length; i++) {
      if (t < s[i].t0) {
        var p0 = s[i - 1];
        return { x: p0.b.x, y: p0.b.y, drag: false };
      }
      if (t <= s[i].t1) {
        var q = easeInOut(clamp((t - s[i].t0) / Math.max(1, s[i].t1 - s[i].t0), 0, 1));
        return { x: lerp(s[i].a.x, s[i].b.x, q), y: lerp(s[i].a.y, s[i].b.y, q), drag: s[i].kind === 'drag' };
      }
    }
    var last = s[s.length - 1];
    return { x: last.b.x, y: last.b.y, drag: false };
  }
  /* ---------------- drawing one frame ---------------- */
  function typeText(u, p) {
    var n = Math.round(p * u.chars), done = 0, i;
    for (i = 0; i < u.spans.length; i++) {
      var s = u.segs[i], sp = u.spans[i];
      var take = clamp(n - done, 0, s.t.length);
      if (sp._n !== take) { sp.textContent = s.t.slice(0, take); sp._n = take; }
      done += s.t.length;
    }
    if (u.caret) u.caret.classList.toggle('is-off', !(p > 0 && p < 1));
  }

  var flockPt = { x: 0, y: 0 };

  function render(t) {
    var i, u, dragging = false;

    var cam = cameraAt(t);
    stage.style.transform = 'translate3d(0,' + (-cam.y).toFixed(1) + 'px,0) scale(' + cam.s.toFixed(4) + ')';

    var gridOn = t > 420 && t < FADE - 900;
    if (gridOn !== grid._on) { grid._on = gridOn; grid.classList.toggle('on', gridOn); }

    var gop = clamp((t - 500) / 800, 0, 1) * (1 - clamp((t - 42000) / 1400, 0, 1));
    for (i = 0; i < guideEls.length; i++) guideEls[i].style.opacity = gop.toFixed(3);

    for (i = 0; i < units.length; i++) {
      u = units[i];
      if (t < u.t0 - 30) {
        if (u._on) { u._on = false; u.el.classList.remove('on'); }
        continue;
      }
      if (!u._on) { u._on = true; u.el.classList.add('on'); }

      var dt = t - u.t0;
      var dragP = clamp(dt / u.drag, 0, 1);
      var penP = clamp((dt - u.drag) / u.pen, 0, 1);
      var typeP = clamp((dt - u.drag - u.pen) / Math.max(1, u.dur - u.drag - u.pen), 0, 1);

      if (u.dragEl) {
        if (dragP < 1) {
          var dw = Math.max(2, u.rect.w * easeOut(dragP)), dh = Math.max(2, u.rect.h * easeOut(dragP));
          u.dragEl.style.width = dw.toFixed(1) + 'px';
          u.dragEl.style.height = dh.toFixed(1) + 'px';
          u.dragEl.style.opacity = '1';
          u.sizeEl.style.opacity = '1';
          u.sizeEl.textContent = Math.round(dw) + ' \u00d7 ' + Math.round(dh);
        } else if (u.dragEl.style.opacity !== '0') {
          u.dragEl.style.opacity = '0';
          u.sizeEl.style.opacity = '0';
        }
      }

      if (u.lines) {
        var seg = 1 / u.lines.length;
        for (var li = 0; li < u.lines.length; li++) {
          var lp = easeOut(clamp((penP - li * seg) / seg, 0, 1));
          u.lines[li].style.transform = (li === 0 || li === 2) ? 'scaleX(' + lp.toFixed(3) + ')' : 'scaleY(' + lp.toFixed(3) + ')';
        }
      } else if (u.edge) {
        u.edge.style.opacity = penP > 0.04 ? '1' : '0';
        u.edge.style.transform = 'scale(' + (0.95 + 0.05 * easeOut(penP)).toFixed(3) + ')';
      }

      if (u.fillEl) {
        var fp = easeOut(clamp((dt - u.drag) / Math.max(1, u.dur * 0.62), 0, 1));
        u.fillEl.style.transform = 'scaleY(' + fp.toFixed(3) + ')';
        u.fillEl.style.opacity = fp > 0.01 ? '1' : '0';
      }

      if (u.artEl) {
        var ap = clamp((dt - u.drag - u.pen * 0.45) / Math.max(1, u.dur * 0.55), 0, 1);
        var ap2 = easeOut(ap);
        u.artEl.style.opacity = ap > 0 ? '1' : '0';
        u.artEl.style.clipPath = 'inset(0 0 ' + ((1 - ap2) * 100).toFixed(2) + '% 0)';
        u.artLine.style.opacity = (ap > 0 && ap < 1) ? '1' : '0';
        u.artLine.style.top = (ap2 * u.rect.h).toFixed(1) + 'px';
      }

      if (u.labEl) u.labEl.style.opacity = penP > 0.55 ? '1' : '0';

      if (u.spans) typeText(u, typeP);
    }

    /* cursors */
    flockPt = (mx > 4 && my > 4) ? { x: mx, y: my } : { x: vw * 0.5, y: vh * 0.84 };
    for (i = 0; i < CURS.length; i++) {
      var cu = CURS[i], pos;
      if (t < 260) { if (cu._on) { cu._on = false; cu.el.classList.remove('on'); } continue; }
      if (!cu._on) { cu._on = true; cu.el.classList.add('on'); }
      if (t >= FLOCK) {
        var fp2 = easeInOut(clamp((t - FLOCK) / Math.max(1, GOLIVE - FLOCK - 500), 0, 1));
        var ang = cu.baseAng + fp2 * 7.4;
        var rad = (1 - fp2) * (180 + (i % 3) * 70);
        pos = { x: flockPt.x + Math.cos(ang) * rad, y: flockPt.y + Math.sin(ang) * rad * 0.7, drag: false };
      } else if (t < 2100) {
        var gp = easeOut(clamp((t - 300) / 1500, 0, 1));
        pos = { x: cu.start.x + Math.sin(t / 480 + i * 1.7) * 12 * gp, y: cu.start.y + Math.cos(t / 560 + i * 1.3) * 9 * gp, drag: false };
      } else {
        pos = cursorAt(cu, t);
        pos.x = pos.x * cam.s + vw * (1 - cam.s) * 0.5;
        pos.y = pos.y * cam.s - cam.y;
      }
      cu.el.style.transform = 'translate3d(' + pos.x.toFixed(1) + 'px,' + pos.y.toFixed(1) + 'px,0)';
      if (pos.drag) {
        dragging = true;
        xh.style.top = pos.y.toFixed(1) + 'px';
        xv.style.left = pos.x.toFixed(1) + 'px';
      }
    }
    var xop = dragging ? '1' : '0';
    if (xh.style.opacity !== xop) { xh.style.opacity = xop; xv.style.opacity = xop; }

    /* Go live */
    var liveOn = t > GOLIVE - 900;
    if (liveOn !== liveEl._on) { liveEl._on = liveOn; liveEl.classList.toggle('on', liveOn); }
    if (liveOn) {
      var lp = clamp((t - (GOLIVE - 900)) / Math.max(1, FADE - GOLIVE + 900), 0, 1);
      liveEl.style.setProperty('--p', lp.toFixed(3));
    }
  }

  /* ---------------- starting, skipping, ending ---------------- */
  var cue = null;
  function startCue() {
    if (!(window.PRSoundOn && window.PRSoundOn())) return;
    try {
      cue = new Audio('assets/build-cue.mp3');
      cue.volume = 0.55;
      var pr = cue.play();
      if (pr && pr.catch) pr.catch(function () { cue = null; });
    } catch (e) { cue = null; }
  }
  function fadeCue() {
    if (!cue) return;
    var el = cue, v = el.volume;
    cue = null;
    var iv = window.setInterval(function () {
      v = Math.max(0, v - 0.06);
      try { el.volume = v; } catch (e) {}
      if (v <= 0) { window.clearInterval(iv); try { el.pause(); } catch (e) {} }
    }, 90);
  }
  /* the build is over: the cue goes, and the bed is the site's again */
  function settleSound() {
    fadeCue();
    if (typeof window.PRStingDone === 'function') { try { window.PRStingDone(); } catch (e) {} }
  }

  function skipEl() { return doc.getElementById('tideSkip'); }

  function teardown() {
    T.playing = false;
    swarmOn = false;
    if (T.raf) { window.cancelAnimationFrame(T.raf); T.raf = 0; }
    root.classList.remove('swarm-on');
    if (window.__lenis && window.__lenis.start) { try { window.__lenis.start(); } catch (e) {} }
    var sk = skipEl();
    if (sk) { sk.classList.remove('is-on'); sk.remove(); }
    if (cur) cur.classList.add('is-on');
    settleSound();
    if (sw && sw.parentNode) sw.parentNode.removeChild(sw);
    sw = null; stage = null; units = []; CURS = [];
    try { sessionStorage.setItem('pr-built', '1'); } catch (e) {}
    livePointer();
  }

  function endSwarm(fast) {
    if (!swarmOn || T.ended) return;
    T.ended = true;
    T.playing = false;
    if (T.raf) { window.cancelAnimationFrame(T.raf); T.raf = 0; }
    if (sw) {
      sw.classList.remove('on');
      sw.classList.add('out');
    }
    if (fast && sw) sw.style.transitionDuration = '0.18s';
    window.setTimeout(teardown, fast ? 200 : 760);
  }

  function loop(now) {
    if (!T.playing) return;
    T.t = now - T.t0;
    if (T.t >= FADE) { render(FADE - 1); endSwarm(false); return; }
    render(T.t);
    T.raf = window.requestAnimationFrame(loop);
  }

  function startSwarm() {
    if (swarmOn || T.ended || !sw) return;
    swarmOn = true;
    T.playing = true;
    T.t = 0;
    root.classList.add('swarm-on');
    if (window.__lenis && window.__lenis.stop) { try { window.__lenis.stop(); } catch (e) {} }
    if (cur) cur.classList.remove('is-on');
    var sk = skipEl();
    if (sk) {
      sk.classList.add('is-on');
      sk.addEventListener('click', function (e) { e.preventDefault(); endSwarm(true); });
    }
    sw.classList.add('on');
    startCue();
    render(0);
    T.t0 = performance.now();
    T.raf = window.requestAnimationFrame(loop);
  }

  /* nothing scrolls behind the build: the overlay keeps the wheel and the keys */
  function lockInput() {
    var stop = function (e) { if (swarmOn) { e.preventDefault(); } };
    window.addEventListener('wheel', stop, { passive: false });
    window.addEventListener('touchmove', stop, { passive: false });
    window.addEventListener('keydown', function (e) {
      if (!swarmOn) return;
      var k = e.key;
      if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'PageDown' || k === 'PageUp' || k === ' ' || k === 'Home' || k === 'End') e.preventDefault();
    }, { passive: false });
  }

  /* ---------------- decide what this visit gets ---------------- */
  var seen = false, restored = false;
  try { seen = sessionStorage.getItem('pr-built') === '1'; } catch (e) {}
  window.addEventListener('pageshow', function (e) { if (e.persisted) restored = true; });

  root.classList.remove('pre-build');

  /* The finished state of the page is what the build resolves to: .is-stage with
     every block at --p:1. That is also what carries the live pointer treatment,
     the card tilt and the hero parallax, so it is set on every visit. */
  (function settle() {
    touchPointer();
    body.classList.add('is-stage');
    var els = [].slice.call(doc.querySelectorAll('.sec-head, .deck-card, .hello-sec, .hero-proof, [data-depth]'));
    for (var i = 0; i < els.length; i++) els[i].style.setProperty('--p', '1');
  })();

  if (reduce.matches || STATIC || seen || restored) {
    var s0 = skipEl();
    if (s0) s0.remove();
    livePointer();
    return;
  }

  try { sessionStorage.setItem('pr-built', '1'); } catch (e) {}

  function boot() {
    buildOverlay();
    lockInput();
    var t0 = Date.now();
    var iv = window.setInterval(function () {
      var gate = doc.querySelector('.gate');
      var sting = doc.getElementById('sting');
      var stingUp = sting && sting.style.display !== 'none' && sting.classList.contains('is-on');
      if ((!gate && !stingUp) || Date.now() - t0 > 4200) {
        window.clearInterval(iv);
        startSwarm();
      }
    }, 60);
  }

  if (doc.fonts && doc.fonts.ready && doc.fonts.ready.then) {
    doc.fonts.ready.then(function () { window.setTimeout(boot, 30); });
  } else {
    window.setTimeout(boot, 60);
  }
})();
