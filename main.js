// Theme toggle (a circle of the new theme grows from the button), soft
// blur-in reveals and project names that unscramble on hover.
// Motion is skipped under reduced motion.
(function () {
  var root = document.documentElement;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var INK = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';

  /* ---------- theme toggle ---------- */
  var btn = document.getElementById('theme-toggle');
  var sun = '<svg viewBox="0 0 24 24" width="24" height="24" ' + INK + '><path d="M12 7.6c2.6-.2 4.6 1.8 4.4 4.4-.2 2.4-2 4.4-4.4 4.4S7.6 14.6 7.6 12c0-2.4 1.8-4.2 4.4-4.4z"/><path d="M12 2.6v2M12 19.4v2.2M4.6 4.8l1.6 1.4M17.8 17.6l1.6 1.6M2.4 12.2h2M19.6 11.8h2.2M4.8 19.2l1.4-1.4M17.6 6.4l1.6-1.6"/></svg>';
  var moon = '<svg viewBox="0 0 24 24" width="24" height="24" ' + INK + '><path d="M20.6 13.2c-1 4.4-5.2 7.4-9.6 6.8-4.6-.6-7.8-4.8-7.2-9.4.4-3.6 3-6.4 6.4-7.2-1.6 3.2-.8 7 2 9.2 2.4 1.8 5.6 2 8.4.6z"/></svg>';
  function isDark() { return root.dataset.theme === 'dark'; }   // light unless dark was picked
  function label() { btn.innerHTML = isDark() ? sun : moon; }
  function flip() {
    var next = isDark() ? 'light' : 'dark';
    root.dataset.theme = next;
    localStorage.setItem('theme', next);
    label();
  }
  btn.addEventListener('click', function () {
    if (still || !document.startViewTransition) { flip(); return; }
    var r = btn.getBoundingClientRect();
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    var end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(flip).ready.then(function () {
      root.animate(
        { clipPath: ['circle(0 at ' + x + 'px ' + y + 'px)', 'circle(' + end + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 650, easing: 'cubic-bezier(.4, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' });
    });
  });
  label();

  /* ---------- soft reveal as things come into view ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  document.querySelectorAll('.table').forEach(function (t) {
    t.querySelectorAll('li').forEach(function (li, i) { li.style.setProperty('--i', i); });
  });
  if (still || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.1 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  if (!fine || still) return;

  /* ---------- project names unscramble on hover ---------- */
  var GLYPHS = 'abcdefghijklmnopqrstuvwxyz';
  document.querySelectorAll('.table a').forEach(function (row) {
    var el = row.querySelector('.name');
    if (!el) return;
    var text = el.dataset.text;
    var timer = null;
    row.addEventListener('mouseenter', function () {
      if (!el.style.minWidth) el.style.minWidth = el.getBoundingClientRect().width + 'px';
      var frame = 0, total = 12;
      clearInterval(timer);
      timer = setInterval(function () {
        frame++;
        var done = Math.floor(text.length * frame / total);
        el.textContent = text.split('').map(function (ch, i) {
          if (i < done || ch === ' ') return ch;
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }).join('');
        if (frame >= total) { clearInterval(timer); el.textContent = text; }
      }, 30);
    });
  });
})();
