/* Mia runner: a little 3D caricature of Mia that runs along the bottom of the nav bar,
   dragging her tools behind her on a rope (funnel, Salesforce, Figma, Photoshop, Illustrator,
   paintbrush, gear, cloud, code block).
   She runs once shortly after the page loads, then again every so often.
   The coffee cup button in the nav gives her a coffee break: she sits in place and sips.
   The choice is remembered. When a page loads, a callout under the button says how to stop her,
   or how to get her running again if she was left sitting. It goes away by itself after a while.
   Closing it, or using the button, hides it on the next pages of the visit. A new visit or a reload brings it back,
   but each visitor sees it at most TIP_MAX times a day.
   Visitors who prefer reduced motion get the coffee break by default.

   Setup: put this file next to theme.js, put mia-run.webp, mia-sit.webp and mia-train.webp in img/,
   and add  <script src="mia-runner.js" defer></script>  after theme.js on each page. */
(function () {
  var KEY = 'mia-coffee-break', TIP_KEY = 'mia-coffee-tip', DAY_KEY = 'mia-tip-day';
  var ART = '?v=f102d56c';          /* change this whenever the pictures of her change */
  var RUN_FRAMES = 16, SIT_FRAMES = 48;
  var SPEED = 115;              /* px per second */
  var FIRST_DELAY = 1200;       /* ms after load */
  var TIP_MAX = 2;              /* times a day a visitor sees the callout */
  var SIT_TIP = 12000;          /* ms the callout stays when she is sitting */
  var GAP_MIN = 16000, GAP_MAX = 26000; /* ms between runs */

  var src = (document.currentScript && document.currentScript.src) || '';
  var base = src.replace(/[^\/]*$/, '');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  var css = '' +
    '.mia-runner{position:absolute;left:0;bottom:0;z-index:-1;pointer-events:none;' +
    '--mw:301px;--sw:56px;width:var(--mw);height:84px;background-repeat:no-repeat;background-size:auto 100%;' +
    'opacity:0;transition:opacity .35s ease;will-change:transform}' +
    '.mia-runner.is-shown{opacity:1}' +
    '.mia-runner.is-running{background-image:url(' + base + 'img/mia-run.webp' + ART + ');animation:mia-run .62s steps(' + RUN_FRAMES + ') infinite}' +
    '.mia-runner.is-sitting{background-image:url(' + base + 'img/mia-train.webp' + ART + ')}' +
    '.mia-runner.is-sitting::after{content:"";position:absolute;right:0;top:0;width:var(--sw);height:100%;' +
    'background:url(' + base + 'img/mia-sit.webp' + ART + ') 0 0/auto 100% no-repeat;animation:mia-sit 3.2s steps(' + SIT_FRAMES + ') infinite}' +
    '@keyframes mia-run{from{background-position:0 0}to{background-position:calc(var(--mw) * -' + RUN_FRAMES + ') 0}}' +
    '@keyframes mia-sit{from{background-position:0 0}to{background-position:calc(var(--sw) * -' + SIT_FRAMES + ') 0}}' +
    '@media (max-width:900px){.mia-runner{--mw:172px;--sw:32px;height:48px}}' +
    '@media (prefers-reduced-motion:reduce){.mia-runner.is-sitting::after{animation:none}}' +
    '.mia-coffee{flex:none;width:40px;height:40px;border-radius:50%;border:1px solid var(--border);background:transparent;' +
    'color:var(--white);display:inline-flex;align-items:center;justify-content:center;padding:0;margin-left:12px;' +
    'transition:border-color .2s,color .2s,transform .3s}' +
    '.mia-coffee:hover{border-color:var(--accent);color:var(--accent);transform:translateY(-2px)}' +
    '.mia-coffee[aria-pressed="true"]{border-color:var(--accent);color:var(--accent)}' +
    '.mia-coffee:focus-visible{outline:2px solid var(--accent);outline-offset:3px}' +
    '.mia-coffee svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}' +
    '@media (max-width:900px){.mia-coffee{width:36px;height:36px;margin-left:10px}}' +
    '.mia-tip{position:absolute;top:calc(100% + 12px);width:252px;display:flex;align-items:flex-start;gap:6px;padding:14px 8px 14px 18px;' +
    'border-radius:16px;background:var(--white);color:var(--black);font-size:.92rem;line-height:1.4;box-shadow:0 18px 40px -14px rgba(0,0,0,.5);' +
    'opacity:0;visibility:hidden;transform:translateY(-8px);transition:opacity .3s,transform .3s,visibility .3s}' +
    '.mia-tip.on{opacity:1;visibility:visible;transform:none}' +
    '.mia-tip::before{content:"";position:absolute;top:-6px;right:var(--tip,20px);width:14px;height:14px;margin-right:-7px;border-radius:3px;background:inherit;transform:rotate(45deg)}' +
    '.mia-tip p{margin:0;flex:1}.mia-tip b{display:block;font-weight:700}' +
    '.mia-tip button{flex:none;width:32px;height:32px;margin-top:-5px;border:0;border-radius:50%;background:none;color:inherit;font:inherit;font-size:1.25rem;line-height:1}' +
    '.mia-tip button:focus-visible{outline:2px solid currentColor;outline-offset:-2px}' +
    '.mia-coffee.is-tipped{border-color:var(--accent);color:var(--accent);animation:mia-ring 1.6s ease-out infinite}' +
    '@keyframes mia-ring{from{box-shadow:0 0 0 0 color-mix(in srgb,var(--accent) 55%,transparent)}to{box-shadow:0 0 0 14px transparent}}' +
    '@media (hover:none),(pointer:coarse){.mia-tip button{cursor:pointer}}' +
    '@media (max-width:640px){.mia-tip{display:none}}' +
    '@media (prefers-reduced-motion:reduce){.mia-tip{transition:none}.mia-coffee.is-tipped{animation:none}}';

  var CUP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h12v5a5 5 0 01-5 5H9a5 5 0 01-5-5z"/>' +
    '<path d="M16 10h1.5a2.5 2.5 0 010 5H16"/><path d="M8 3c-.6.8-.6 1.7 0 2.5M12 3c-.6.8-.6 1.7 0 2.5"/></svg>';

  function saved(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  /* how often the callout was shown today, kept as "date|count" in the visitor's own time */
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function tipsToday() { var v = (saved(DAY_KEY) || '').split('|'); return v[0] === today() ? +v[1] || 0 : 0; }
  function tipClosed() { try { return sessionStorage.getItem(TIP_KEY) === 'done'; } catch (e) { return false; } }
  /* arriving from somewhere else, or reloading, starts fresh; moving between pages of the site does not */
  function freshVisit() {
    var n = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    if (n && n.type === 'reload') return true;
    if (n && n.type === 'back_forward') return false;
    return document.referrer.indexOf(location.origin + '/') !== 0;
  }
  function openTip() { try { sessionStorage.removeItem(TIP_KEY); } catch (e) {} }
  function closeTip() { try { sessionStorage.setItem(TIP_KEY, 'done'); } catch (e) {} }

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

    /* the callout that points at the cup */
    var tip = document.createElement('div');
    tip.className = 'mia-tip';
    tip.innerHTML = '<p></p><button type="button" aria-label="Close this tip">&times;</button>';
    btn.insertAdjacentElement('afterend', tip);
    if (freshVisit()) openTip();
    var tipDone = tipClosed();
    function aimTip() {
      var n = nav.getBoundingClientRect(), c = btn.getBoundingClientRect();
      var mid = n.right - (c.left + c.width / 2), right = Math.max(12, mid - 126);
      tip.style.right = right + 'px';
      tip.style.setProperty('--tip', (mid - right) + 'px');
    }
    function showTip() {
      if (tipDone || !btn.offsetWidth || tipsToday() >= TIP_MAX) return;
      save(DAY_KEY, today() + '|' + (tipsToday() + 1));
      tip.querySelector('p').innerHTML = sitting
        ? '<b>Want her to run again?</b>Click the coffee cup and she\'ll get going.'
        : '<b>Want her to stop running?</b>Click the coffee cup and she\'ll take a break.';
      aimTip(); tip.classList.add('on'); btn.classList.add('is-tipped');
    }
    /* keep it open while someone is reading it or has the focus on it */
    function hideTip() {
      if (tip.matches(':hover') || tip.contains(document.activeElement)) { setTimeout(hideTip, 1000); return; }
      tip.classList.remove('on'); btn.classList.remove('is-tipped');
    }
    function endTip() {
      tipDone = true; closeTip();
      tip.classList.remove('on'); btn.classList.remove('is-tipped');
    }
    tip.querySelector('button').addEventListener('click', function () { btn.focus({ preventScroll: true }); endTip(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && tip.classList.contains('on')) endTip(); });
    var menu = nav.querySelector('.nav-menu');
    if (menu) menu.addEventListener('click', function () { tip.classList.remove('on'); btn.classList.remove('is-tipped'); });

    /* preload both sprite sheets */
    [base + 'img/mia-run.webp' + ART, base + 'img/mia-sit.webp' + ART, base + 'img/mia-train.webp' + ART].forEach(function (u) { var i = new Image(); i.src = u; });

    var pref = saved(KEY);
    var sitting = pref ? pref === 'sit' : calm.matches;
    var x = 0, running = false, last = 0, timer = 0;

    function w() { return mia.offsetWidth || 301; }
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
      if (x > navW() + 4) { stopRun(); tipDone = true; hideTip(); schedule(GAP_MIN + Math.random() * (GAP_MAX - GAP_MIN)); return; }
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
        showTip();
      }, ms);
    }
    /* she was left sitting: say how to get her going, once per visit */
    function sitTip(ms) {
      setTimeout(function () {
        if (!sitting || tipDone) return;
        if (document.hidden) { sitTip(3000); return; }
        showTip(); closeTip();
        setTimeout(function () { if (!tipDone) { tipDone = true; hideTip(); } }, SIT_TIP);
      }, ms);
    }
    /* the middle of the open space between the logo and the first control on the right */
    function freeSpot() {
      var nr = nav.getBoundingClientRect(), left = 0, right = nr.width;
      var logo = nav.querySelector('.nav-logo');
      if (logo) left = logo.getBoundingClientRect().right - nr.left;
      Array.prototype.forEach.call(nav.children, function (el) {
        if (el === logo || el === mia || el === tip) return;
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
      save(KEY, sitting ? 'sit' : 'run');
      endTip();
      label();
      if (sitting) sit(); else startRun(x);
    });
    window.addEventListener('resize', function () {
      if (sitting) { x = Math.max(8, Math.min(x, navW() - w() - 8)); place(); }
      aimTip();
    });

    label();
    if (sitting) { sit(); sitTip(FIRST_DELAY); } else schedule(FIRST_DELAY);
  });
})();
