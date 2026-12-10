/* a slow field of small warm dots behind everything: cheap, quiet, and still
   when the reader asks for less motion */
(function () {
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  var cv = document.createElement('canvas');
  cv.id = 'stars';
  cv.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(cv, document.body.firstChild);

  var ctx = cv.getContext('2d');
  if (!ctx) { cv.remove(); return; }

  var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  var W = 0, H = 0, dots = [], raf = 0, running = false, last = 0;
  var FRAME = 1000 / 24;                 /* 24fps is plenty for a drift this slow */
  var COLORS = ['255,138,76', '255,181,107', '247,233,220'];

  function size() {
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build();
  }

  function build() {
    /* capped: a mid-range phone gets about sixty dots, never more */
    var n = Math.round(Math.min(64, Math.max(28, (W * H) / 22000)));
    dots = [];
    for (var i = 0; i < n; i++) {
      dots.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 0.6 + Math.random() * 1.1,
        c: COLORS[i % COLORS.length],
        a: 0.10 + Math.random() * 0.26,
        vx: (Math.random() - 0.5) * 0.05,
        vy: -0.012 - Math.random() * 0.03,
        ph: Math.random() * Math.PI * 2,
        sp: 0.0006 + Math.random() * 0.0014
      });
    }
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < dots.length; i++) {
      var d = dots[i];
      if (!reduce) {
        d.x += d.vx; d.y += d.vy;
        if (d.y < -6) { d.y = H + 6; d.x = Math.random() * W; }
        if (d.x < -6) d.x = W + 6;
        if (d.x > W + 6) d.x = -6;
      }
      var tw = reduce ? 1 : 0.72 + 0.28 * Math.sin(t * d.sp + d.ph);
      ctx.beginPath();
      ctx.fillStyle = 'rgba(' + d.c + ',' + (d.a * tw).toFixed(3) + ')';
      ctx.arc(d.x, d.y, d.r, 0, 6.2832);
      ctx.fill();
    }
  }

  function loop(t) {
    if (!running) return;
    raf = window.requestAnimationFrame(loop);
    if (t - last < FRAME) return;
    last = t;
    draw(t);
  }

  function start() {
    if (running || reduce) return;
    running = true; last = 0; raf = window.requestAnimationFrame(loop);
  }
  function stop() { running = false; window.cancelAnimationFrame(raf); }

  size();
  if (reduce) { draw(0); }
  else { start(); }

  var rt;
  window.addEventListener('resize', function () {
    window.clearTimeout(rt);
    rt = window.setTimeout(function () { size(); if (reduce) draw(0); }, 220);
  }, { passive: true });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { stop(); } else { if (!reduce) start(); }
  });
})();
