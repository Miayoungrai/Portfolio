/* Hero "live design canvas": the home hero looks like a design file in progress.
   An orange "Mia" cursor selects the headline, tries color swatches on "Experiences",
   measures spacing under the headline and lands on the primary button, then loops.
   The visitor's own cursor gets a blue "You" tag while it is over the hero.
   Runs only on wide screens with a mouse; with reduced motion, a still selection is shown. */
(function () {
  var hero = document.getElementById('hero');
  if (!hero) return;
  var title = hero.querySelector('.hero-title');
  var l2 = title && title.querySelector('.line2');
  var sub = hero.querySelector('.hero-subtitle');
  var btn = hero.querySelector('.btn-primary');
  if (!title || !l2 || !sub || !btn) return;

  var wide = window.matchMedia('(min-width: 901px)');
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  function mk(cls, html) {
    var d = document.createElement('div');
    d.className = cls; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = html || '';
    hero.appendChild(d);
    return d;
  }
  var sel = mk('cv-sel', '<i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><span class="cv-tag"></span><span class="cv-size"></span>');
  var red = mk('cv-red', '<b></b>');
  var cur = mk('cv-cur', '<svg viewBox="0 0 24 24"><path d="M3 2l7 19 2.6-7.6L20 11z"/></svg><span>Mia</span>');
  var sw = mk('cv-sw', '<span class="g0"></span><span class="g1"></span><span class="g2"></span>');

  /* measure the text itself, not its (full-width) block */
  function R(el) {
    var h = hero.getBoundingClientRect(), r = el.getBoundingClientRect();
    if (el === title || el === sub) { var rg = document.createRange(); rg.selectNodeContents(el); r = rg.getBoundingClientRect(); }
    return { x: r.left - h.left, y: r.top - h.top, w: r.width, h: r.height };
  }
  function box(el, tag, pad) {
    var r = R(el);
    sel.style.left = (r.x - pad) + 'px'; sel.style.top = (r.y - pad) + 'px';
    sel.style.width = (r.w + pad * 2) + 'px'; sel.style.height = (r.h + pad * 2) + 'px';
    sel.querySelector('.cv-tag').textContent = tag;
    sel.querySelector('.cv-size').textContent = Math.round(r.w) + ' × ' + Math.round(r.h);
    sel.classList.add('on');
  }
  function move(x, y) { cur.classList.add('on'); cur.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }
  function moveTo(el, fx, fy) { var r = R(el); move(r.x + r.w * fx, r.y + r.h * fy); }
  function click() { cur.classList.add('click'); setTimeout(function () { cur.classList.remove('click'); }, 180); }
  function swatch(i) {
    l2.classList.remove('cv-g1', 'cv-g2');
    if (i) l2.classList.add('cv-g' + i);
    for (var k = 0; k < sw.children.length; k++) sw.children[k].classList.toggle('sel', k === i);
  }
  function home() { move(hero.clientWidth * 0.7, hero.clientHeight * 0.2); box(title, 'H1 · Gloock', 12); }

  var steps = [
    [0, home],
    [900, function () { moveTo(l2, 0.55, 0.55); }],
    [2000, function () { click(); box(l2, 'Experiences · Gradient', 6); }],
    [2600, function () { var r = R(l2); sw.style.left = (r.x + r.w + 26) + 'px'; sw.style.top = (r.y + r.h * 0.25) + 'px'; sw.classList.add('on'); }],
    [3300, function () { moveTo(sw.children[1], 0.5, 0.5); }],
    [4400, function () { click(); swatch(1); }],
    [5200, function () { moveTo(sw.children[2], 0.5, 0.5); }],
    [6200, function () { click(); swatch(2); }],
    [7000, function () { moveTo(sw.children[0], 0.5, 0.5); }],
    [8000, function () { click(); swatch(0); }],
    [8600, function () { sw.classList.remove('on'); moveTo(sub, 0.4, 0.5); }],
    [9700, function () {
      click(); box(sub, 'Intro · DM Sans', 8);
      var a = R(title), b = R(sub), gap = b.y - a.y - a.h;
      red.style.left = (a.x + a.w * 0.5) + 'px'; red.style.top = (a.y + a.h) + 'px'; red.style.height = gap + 'px';
      red.querySelector('b').textContent = Math.round(gap); red.classList.add('on');
    }],
    [11200, function () { red.classList.remove('on'); moveTo(btn, 0.6, 0.6); }],
    [12300, function () { click(); box(btn, 'Button · Primary', 6); }],
    [13800, home]
  ];
  var LOOP = 15500, timers = [], running = false, visible = true;

  function stop() { timers.forEach(clearTimeout); timers = []; running = false; }
  function reset() { stop(); swatch(0); sw.classList.remove('on'); red.classList.remove('on'); cur.classList.remove('on'); sel.classList.remove('on'); }
  function cycle() {
    if (!running) return;
    steps.forEach(function (s) { timers.push(setTimeout(s[1], s[0])); });
    timers.push(setTimeout(cycle, LOOP));
  }
  function start() { if (running) return; running = true; timers.push(setTimeout(cycle, 1500)); }

  function update() {
    reset();
    if (!wide.matches) return;
    if (calm.matches || !fine.matches) { box(title, 'H1 · Gloock', 12); return; }
    if (visible && !document.hidden) start();
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) update(); else stop(); }, { threshold: 0.2 }).observe(hero);
  }
  document.addEventListener('visibilitychange', update);
  [wide, fine, calm].forEach(function (m) { if (m.addEventListener) m.addEventListener('change', update); });
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(update, 250); });

  /* the visitor's "You" tag */
  if (fine.matches && !calm.matches) {
    var you = document.createElement('div');
    you.className = 'cv-you'; you.setAttribute('aria-hidden', 'true'); you.textContent = 'You';
    document.body.appendChild(you);
    hero.addEventListener('mousemove', function (e) {
      you.classList.add('on');
      you.style.transform = 'translate(' + (e.clientX + 16) + 'px,' + (e.clientY + 18) + 'px)';
    }, { passive: true });
    hero.addEventListener('mouseleave', function () { you.classList.remove('on'); });
  }

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(update); else update();
})();
