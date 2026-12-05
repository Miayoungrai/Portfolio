/* Mia runner: a little 3D caricature of Mia that runs along the bottom of the nav bar,
   dragging her tools behind her on a rope (funnel, CRM cloud, dashboard widget, palette,
   tablet, pencil, cloud, code block).
   She runs once shortly after the page loads, then again every so often.
   The coffee cup button in the nav gives her a coffee break: she sits in place and sips.
   The choice is remembered. Visitors who prefer reduced motion get the coffee break by default.

   Setup: put this file next to theme.js, put mia-run.webp, mia-sit.webp and mia-train.webp in img/,
   and add  <script src="mia-runner.js" defer></script>  after theme.js on each page. */
(function () {
  var KEY = 'mia-coffee-break';
  var RUN_FRAMES = 16, SIT_FRAMES = 48;
  var SPEED = 115;              /* px per second */
  var FIRST_DELAY = 1200;       /* ms after load */
  var GAP_MIN = 16000, GAP_MAX = 26000; /* ms between runs */

  var src = (document.currentScript && document.currentScript.src) || '';
  var base = src.replace(/[^\/]*$/, '');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  var css = '' +
    '.mia-runner{position:absolute;left:0;bottom:0;z-index:-1;pointer-events:none;' +
    '--mw:294px;--sw:56px;width:var(--mw);height:84px;background-repeat:no-repeat;background-size:auto 100%;' +
    'opacity:0;transition:opacity .35s ease;will-change:transform}' +
    '.mia-runner.is-shown{opacity:1}' +
    '.mia-runner.is-running{background-image:url(' + base + 'img/mia-run.webp);animation:mia-run .62s steps(' + RUN_FRAMES + ') infinite}' +
    '.mia-runner.is-sitting{background-image:url(' + base + 'img/mia-train.webp)}' +
    '.mia-runner.is-sitting::after{content:"";position:absolute;right:0;top:0;width:var(--sw);height:100%;' +
    'background:url(' + base + 'img/mia-sit.webp) 0 0/auto 100% no-repeat;animation:mia-sit 3.2s steps(' + SIT_FRAMES + ') infinite}' +
    '@keyframes mia-run{from{background-position:0 0}to{background-position:calc(var(--mw) * -' + RUN_FRAMES + ') 0}}' +
    '@keyframes mia-sit{from{background-position:0 0}to{background-position:calc(var(--sw) * -' + SIT_FRAMES + ') 0}}' +
    '@media (max-width:900px){.mia-runner{--mw:168px;--sw:32px;height:48px}}' +
    '@media (prefers-reduced-motion:reduce){.mia-runner.is-sitting::after{animation:none}}' +
    '.mia-coffee{flex:none;width:40px;height:40px;border-radius:50%;border:1px solid var(--border);background:transparent;' +
    'color:var(--white);display:inline-flex;align-items:center;justify-content:center;padding:0;margin-left:12px;' +
    'transition:border-color .2s,color .2s,transform .3s}' +
    '.mia-coffee:hover{border-color:var(--accent);color:var(--accent);transform:translateY(-2px)}' +
    '.mia-coffee[aria-pressed="true"]{border-color:var(--accent);color:var(--accent)}' +
    '.mia-coffee:focus-visible{outline:2px solid var(--accent);outline-offset:3px}' +
    '.mia-coffee svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}' +
    '@media (max-width:900px){.mia-coffee{width:36px;height:36px;margin-left:10px}}';

  var CUP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h12v5a5 5 0 01-5 5H9a5 5 0 01-5-5z"/>' +
    '<path d="M16 10h1.5a2.5 2.5 0 010 5H16"/><path d="M8 3c-.6.8-.6 1.7 0 2.5M12 3c-.6.8-.6 1.7 0 2.5"/></svg>';

  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  document.addEventListener('DOMContentLoaded', function () {
    var nav = document.querySelector('nav');
    if (!nav || nav.querySelector('.mia-runner')) return;

    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    var mia = document.createElement('div');
    mia.className = 'mia-runner';
    mia.setAttribute('aria-hidden', 'true');
    nav.appendChild(mia);

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mia-coffee';
    btn.innerHTML = CUP;
    var toggle = nav.querySelector('.theme-toggle');
    if (toggle) nav.insertBefore(btn, toggle); else nav.appendChild(btn);

    /* preload both sprite sheets */
    [base + 'img/mia-run.webp', base + 'img/mia-sit.webp', base + 'img/mia-train.webp'].forEach(function (u) { var i = new Image(); i.src = u; });

    var pref = saved();
    var sitting = pref ? pref === 'sit' : calm.matches;
    var x = 0, running = false, last = 0, timer = 0;

    function w() { return mia.offsetWidth || 294; }
    function navW() { return nav.clientWidth; }
    function place() { mia.style.transform = 'translateX(' + Math.round(x) + 'px)'; }
    function label() {
      btn.setAttribute('aria-pressed', sitting ? 'true' : 'false');
      var t = sitting ? 'Let her run again' : 'Coffee break: let her sit';
      btn.setAttribute('aria-label', t); btn.title = t;
    }

    function tick(now) {
      if (!running) return;
      var dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      x += SPEED * (mia.offsetHeight / 84) * dt; /* same pace relative to her size on every screen */
      place();
      if (x > navW() + 4) { stopRun(); schedule(GAP_MIN + Math.random() * (GAP_MAX - GAP_MIN)); return; }
      requestAnimationFrame(tick);
    }
    function startRun(fromX) {
      clearTimeout(timer);
      x = fromX; place();
      mia.classList.remove('is-sitting');
      mia.classList.add('is-running', 'is-shown');
      running = true; last = performance.now();
      requestAnimationFrame(tick);
    }
    function stopRun() {
      running = false;
      mia.classList.remove('is-running', 'is-shown');
    }
    function schedule(ms) {
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (sitting) return;
        if (document.hidden) { schedule(3000); return; }
        startRun(-w() - 4);
      }, ms);
    }
    /* the middle of the open space between the logo and the first control on the right */
    function freeSpot() {
      var nr = nav.getBoundingClientRect(), left = 0, right = nr.width;
      var logo = nav.querySelector('.nav-logo');
      if (logo) left = logo.getBoundingClientRect().right - nr.left;
      Array.prototype.forEach.call(nav.children, function (el) {
        if (el === logo || el === mia) return;
        var r = el.getBoundingClientRect();
        if (r.width && r.left - nr.left > left) right = Math.min(right, r.left - nr.left);
      });
      return Math.round(Math.min((left + right) / 2 - w() / 2, right - w() - 6));
    }
    function sit() {
      clearTimeout(timer);
      var max = navW() - w() - 8;
      var visible = running && x > -w() && x < navW();
      running = false;
      if (!visible) x = freeSpot();
      x = Math.max(8, Math.min(x, max));
      place();
      mia.classList.remove('is-running');
      mia.classList.add('is-sitting', 'is-shown');
    }

    btn.addEventListener('click', function () {
      sitting = !sitting;
      save(sitting ? 'sit' : 'run');
      label();
      if (sitting) sit(); else startRun(x);
    });
    window.addEventListener('resize', function () {
      if (sitting) { x = Math.max(8, Math.min(x, navW() - w() - 8)); place(); }
    });

    label();
    if (sitting) sit(); else schedule(FIRST_DELAY);
  });
})();
