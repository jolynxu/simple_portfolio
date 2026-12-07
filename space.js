// ascii space background: twinkling starfield, shooting stars, a drifting satellite,
// a floating planet and gentle mouse parallax.
(function () {
  var sky = document.getElementById('sky');
  if (!sky) return;

  var far = sky.querySelector('.layer.far');
  var near = sky.querySelector('.layer.near');
  var planet = sky.querySelector('.planet-wrap');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rand = function (a, b) { return a + Math.random() * (b - a); };
  var pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };

  /* ---------- twinkling starfield ---------- */
  var sparklers = [];

  function buildStars() {
    far.textContent = '';
    near.textContent = '';
    sparklers = [];
    var w = window.innerWidth, h = window.innerHeight;
    var count = Math.min(220, Math.round((w * h) / 7000));
    var colL = (w - 600) / 2, colR = colL + 600;   // the text column

    for (var i = 0; i < count; i++) {
      var isNear = Math.random() < 0.3;
      var x = Math.random() * w, y = Math.random() * h;
      var s = document.createElement('span');
      s.className = 'twinkle';
      var ch = isNear ? pick(['+', '*', '.', '+']) : pick(['.', '.', '.', '+']);
      s.textContent = ch;
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      s.style.fontSize = (isNear ? rand(11, 15) : rand(8, 11)).toFixed(1) + 'px';
      var peak = isNear ? rand(0.5, 0.9) : rand(0.25, 0.55);
      if (x > colL - 40 && x < colR + 40) peak *= 0.45;   // keep text readable
      s.style.setProperty('--o', peak.toFixed(2));
      s.style.animationDuration = rand(2.5, 7).toFixed(2) + 's';
      s.style.animationDelay = (-rand(0, 7)).toFixed(2) + 's';
      (isNear ? near : far).appendChild(s);
      if (ch === '+' || ch === '.') sparklers.push(s);
    }
  }

  buildStars();
  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(buildStars, 200);
  });

  if (reduced) return;   // static stars only for reduced motion

  // every so often a star flares: . -> + -> * -> + -> .
  setInterval(function () {
    if (document.hidden || !sparklers.length) return;
    var s = pick(sparklers);
    if (s.dataset.flaring) return;
    s.dataset.flaring = '1';
    var orig = s.textContent;
    var seq = ['+', '*', '+', orig];
    s.classList.add('flare');
    seq.forEach(function (c, i) {
      setTimeout(function () {
        s.textContent = c;
        if (i === seq.length - 1) { s.classList.remove('flare'); delete s.dataset.flaring; }
      }, 120 * (i + 1));
    });
  }, 700);

  /* ---------- shooting stars ---------- */
  function makeTrail(len) {
    var out = [];
    for (var i = 0; i < len - 1; i++) {
      var f = i / (len - 1);
      var c = f < 0.35 ? '.' : f < 0.65 ? '-' : '=';
      if (f < 0.3 && Math.random() < 0.4) c = ' ';
      out.push(c);
    }
    out.push('*');
    return out;
  }

  function shoot(opts) {
    opts = opts || {};
    var w = window.innerWidth, h = window.innerHeight;
    var right = opts.right != null ? opts.right : Math.random() < 0.5;
    var angle = rand(14, 34);
    var rad = angle * Math.PI / 180;
    var dist = Math.hypot(w, h) * rand(0.45, 0.8);
    var x0 = opts.x != null ? opts.x : (right ? rand(-0.1, 0.6) : rand(0.4, 1.1)) * w;
    var y0 = opts.y != null ? opts.y : rand(-0.05, 0.45) * h;
    var x1 = x0 + Math.cos(rad) * dist * (right ? 1 : -1);
    var y1 = y0 + Math.sin(rad) * dist;
    var bright = opts.bright || Math.random() < 0.18;

    var chars = makeTrail(Math.round(rand(7, bright ? 16 : 12)));
    var star = document.createElement('span');
    star.className = 'star';
    var trail = document.createElement('span');
    trail.className = 'trail ' + (right ? 'to-right' : 'to-left') + (bright ? ' bright' : '');
    trail.style.transform = 'rotate(' + (right ? angle : -angle) + 'deg)';
    chars.forEach(function (c, i) {
      var s = document.createElement('span');
      s.textContent = c;
      s.style.opacity = (0.12 + 0.88 * Math.pow(i / (chars.length - 1), 1.6)).toFixed(2);
      if (c === '*') s.className = 'head';
      right ? trail.appendChild(s) : trail.insertBefore(s, trail.firstChild);
    });
    star.appendChild(trail);
    sky.appendChild(star);

    var anim = star.animate([
      { transform: 'translate(' + x0 + 'px,' + y0 + 'px)', opacity: 0 },
      { opacity: 1, offset: 0.12 },
      { opacity: 1, offset: 0.7 },
      { transform: 'translate(' + x1 + 'px,' + y1 + 'px)', opacity: 0 }
    ], { duration: dist / rand(550, 900) * 1000, easing: 'cubic-bezier(.35,0,.75,1)' });
    anim.onfinish = function () { star.remove(); };
  }

  (function loop() {
    setTimeout(function () {
      if (!document.hidden) {
        shoot();
        if (Math.random() < 0.15) setTimeout(shoot, rand(150, 500));   // occasional pair
      }
      loop();
    }, rand(2500, 6500));
  })();
  setTimeout(shoot, 1200);

  // click empty space to make a wish
  document.addEventListener('click', function (e) {
    if (e.target.closest('a, button')) return;
    shoot({ x: e.clientX, y: e.clientY, right: Math.random() < 0.5, bright: true });
  });

  /* ---------- drifting satellite ---------- */
  function satellite() {
    if (document.hidden) return;
    var w = window.innerWidth, h = window.innerHeight;
    var ltr = Math.random() < 0.5;
    var y0 = rand(0.06, 0.3) * h, y1 = y0 + rand(-0.08, 0.12) * h;
    var sat = document.createElement('span');
    sat.className = 'satellite';
    sat.innerHTML = '[##]-(<b>o</b>)-[##]';
    sky.appendChild(sat);
    var x0 = ltr ? -160 : w + 20, x1 = ltr ? w + 20 : -160;
    var tilt = rand(-12, 12);
    var anim = sat.animate([
      { transform: 'translate(' + x0 + 'px,' + y0 + 'px) rotate(' + tilt + 'deg)' },
      { transform: 'translate(' + x1 + 'px,' + y1 + 'px) rotate(' + (tilt + rand(-20, 20)) + 'deg)' }
    ], { duration: rand(38000, 55000), easing: 'linear' });
    anim.onfinish = function () { sat.remove(); };
  }
  setTimeout(function satLoop() {
    satellite();
    setTimeout(satLoop, rand(45000, 90000));
  }, 6000);

  /* ---------- mouse parallax ---------- */
  var tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
  function tick() {
    cx += (tx - cx) * 0.06;
    cy += (ty - cy) * 0.06;
    far.style.transform = 'translate3d(' + (cx * 6) + 'px,' + (cy * 6) + 'px,0)';
    near.style.transform = 'translate3d(' + (cx * 14) + 'px,' + (cy * 14) + 'px,0)';
    planet.style.transform = 'translate3d(' + (cx * 22) + 'px,' + (cy * 22) + 'px,0)';
    raf = (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) ? requestAnimationFrame(tick) : null;
  }
  window.addEventListener('mousemove', function (e) {
    tx = e.clientX / window.innerWidth - 0.5;
    ty = e.clientY / window.innerHeight - 0.5;
    if (!raf) raf = requestAnimationFrame(tick);
  });

  /* ---------- cubesat ---------- */
  // Patrols a rounded-rectangle track around the edge of the screen. It never chases the
  // cursor: mouse movement acts like a breeze. Moving the mouse the way it's travelling
  // speeds it up, moving it the other way slows it down or turns it around, and moving
  // toward or away from the edge nudges it in or out a little. Thrusters puff when it's
  // going fast, the solar panels catch the light now and then, and the antenna pings.
  var cs = document.createElement('pre');
  cs.className = 'cubesat';
  var row = '|' + ['', '', '', ''].map(function () { return '<i>#</i>'; }).join('|') + '|';
  cs.innerHTML =
    '              <b>o</b>\n' +
    '              |\n' +
    ".-------.  .--'--.  .-------.\n" +
    row + '==|[ <u>o</u> ]|==' + row + '\n' +
    row + '  |=====|  ' + row + '\n' +
    "'-------'  '-----'  '-------'\n" +
    '            /   \\';
  sky.appendChild(cs);
  var cells = cs.querySelectorAll('i');

  var sat = {
    V0: 0.04,        // cruising speed along the track (px per ms, ~40px/s)
    VMAX: 0.6,       // top speed when pushed
    GAIN: 0.0006,    // how much a pixel of mouse movement along the track adds to speed
    dist: Math.random() * 3000,   // how far along the track it is (px)
    v: 0.04,         // current speed; negative = travelling the other way
    sway: 0,         // in/out offset from the track (px), springs back to 0
    swayShown: 0,
    halfW: 0, halfH: 0,
    track: null,     // track point + direction at the current position
    x: 0, y: 0,      // where it's drawn (centre)
    puffDebt: 0
  };

  function measure() {
    sat.halfW = cs.offsetWidth / 2;
    sat.halfH = cs.offsetHeight / 2;
  }

  // point on a rounded rectangle inset from the viewport edges, by distance travelled
  function trackAt(s) {
    var w = window.innerWidth, h = window.innerHeight;
    var left = sat.halfW + 24, right = w - sat.halfW - 24;
    var top = sat.halfH + 20, bottom = h - sat.halfH - 20;
    var r = Math.max(10, Math.min(120, (right - left) / 2, (bottom - top) / 2));
    var W = Math.max(0, right - left - 2 * r), H = Math.max(0, bottom - top - 2 * r);
    var A = Math.PI * r / 2, L = 2 * W + 2 * H + 4 * A;
    s = ((s % L) + L) % L;
    var segs = [
      { line: true, x: left + r, y: top, dx: 1, dy: 0, len: W },
      { arc: true, cx: right - r, cy: top + r, a0: -Math.PI / 2, len: A },
      { line: true, x: right, y: top + r, dx: 0, dy: 1, len: H },
      { arc: true, cx: right - r, cy: bottom - r, a0: 0, len: A },
      { line: true, x: right - r, y: bottom, dx: -1, dy: 0, len: W },
      { arc: true, cx: left + r, cy: bottom - r, a0: Math.PI / 2, len: A },
      { line: true, x: left, y: bottom - r, dx: 0, dy: -1, len: H },
      { arc: true, cx: left + r, cy: top + r, a0: Math.PI, len: A }
    ];
    for (var i = 0; i < segs.length; i++) {
      var g = segs[i];
      if (s <= g.len || i === segs.length - 1) {
        if (g.line) return { x: g.x + g.dx * s, y: g.y + g.dy * s, tx: g.dx, ty: g.dy };
        var th = g.a0 + s / r;
        return { x: g.cx + r * Math.cos(th), y: g.cy + r * Math.sin(th), tx: -Math.sin(th), ty: Math.cos(th) };
      }
      s -= g.len;
    }
  }

  function puff(x, y, dirX, dirY) {
    var p = document.createElement('span');
    p.className = 'puff';
    p.textContent = pick(['.', '.', "'", '`', '*']);
    sky.appendChild(p);
    var side = rand(-8, 8), back = rand(18, 45);
    var a = p.animate([
      { transform: 'translate(' + x + 'px,' + y + 'px)', opacity: 0.8 },
      { transform: 'translate(' + (x - dirX * back - dirY * side) + 'px,' + (y - dirY * back + dirX * side) + 'px)', opacity: 0 }
    ], { duration: rand(500, 900), easing: 'ease-out' });
    a.onfinish = function () { p.remove(); };
  }

  function ping() {
    if (!document.hidden && cs.offsetWidth) {
      var x = sat.x, y = sat.y - sat.halfH + 4;
      [0, 380].forEach(function (delay) {
        setTimeout(function () {
          var r = document.createElement('span');
          r.className = 'ping';
          r.textContent = '(   )';
          sky.appendChild(r);
          var a = r.animate([
            { transform: 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%) scale(.4)', opacity: 0.8 },
            { transform: 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%) scale(2.6)', opacity: 0 }
          ], { duration: 1500, easing: 'ease-out' });
          a.onfinish = function () { r.remove(); };
        }, delay);
      });
    }
    setTimeout(ping, rand(8000, 14000));
  }
  setTimeout(ping, rand(3000, 5000));

  function glint() {
    if (!document.hidden) {
      Array.prototype.forEach.call(cells, function (c) {
        setTimeout(function () {
          c.classList.add('glint');
          setTimeout(function () { c.classList.remove('glint'); }, 260);
        }, c.offsetLeft * 4);                         // sweeps left to right
      });
    }
    setTimeout(glint, rand(5000, 9000));
  }
  setTimeout(glint, 2000);

  var lastMouse = null;
  window.addEventListener('mousemove', function (e) {
    var t = sat.track;
    if (lastMouse && t) {
      var dx = e.clientX - lastMouse.x, dy = e.clientY - lastMouse.y;
      var along = dx * t.tx + dy * t.ty;           // movement along the track direction
      var out = dx * t.ty - dy * t.tx;             // movement toward the screen edge
      sat.v = Math.max(-sat.VMAX, Math.min(sat.VMAX, sat.v + along * sat.GAIN));
      sat.sway = Math.max(-30, Math.min(10, sat.sway + out * 0.12));
    }
    lastMouse = { x: e.clientX, y: e.clientY };
  });

  var lastFrame = performance.now();
  function frame(now) {
    var dt = Math.min(now - lastFrame, 50);
    lastFrame = now;
    if (!cs.offsetWidth) { requestAnimationFrame(frame); return; }   // hidden on small screens
    if (!sat.halfW) measure();

    var cruise = (sat.v < 0 ? -1 : 1) * sat.V0;
    sat.v += (cruise - sat.v) * (1 - Math.exp(-dt / 1500));         // ease back to cruising
    sat.dist += sat.v * dt;
    sat.sway *= Math.exp(-dt / 700);
    sat.swayShown += (sat.sway - sat.swayShown) * (1 - Math.exp(-dt / 180));
    if (!isFinite(sat.dist) || !isFinite(sat.v)) { sat.dist = 0; sat.v = sat.V0; }   // never get stuck

    var t = trackAt(sat.dist);
    sat.track = t;
    sat.x = t.x + t.ty * sat.swayShown;          // (t.ty, -t.tx) points out toward the edge
    sat.y = t.y - t.tx * sat.swayShown;

    var dir = sat.v < 0 ? -1 : 1, mx = t.tx * dir, my = t.ty * dir;
    var boost = (Math.abs(sat.v) - sat.V0 * 2.5) / (sat.VMAX - sat.V0 * 2.5);
    if (boost > 0) {
      sat.puffDebt += dt * 0.045 * Math.min(1, boost + 0.15);
      while (sat.puffDebt >= 1) {
        sat.puffDebt -= 1;
        puff(sat.x - mx * (sat.halfW + 2), sat.y - my * (sat.halfH + 2), mx, my);
      }
    } else sat.puffDebt = 0;

    var rot = Math.max(-10, Math.min(10, sat.v * 20)) + Math.sin(now / 2600) * 2.5;
    cs.style.transform = 'translate3d(' + (sat.x - sat.halfW).toFixed(1) + 'px,' +
      (sat.y - sat.halfH).toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg)';
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.addEventListener('resize', function () { sat.halfW = 0; });
})();
