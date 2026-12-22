/* Walk-in case study gallery (home page, Projects section).
   To change what hangs on a wall, edit ROOMS below. Every room tells its story in the
   same four steps: problem, idea, design (a before / after slider) and result. */
(function () {
  var DIR = 'img/case-gallery/';
  var ROOMS = [
    {
      id: 'copilot', name: 'AI Support Copilot', kind: 'An AI helper for support teams', page: 'ai-copilot-case-study.html',
      problem: { img: 'copilot-problem.svg', title: 'AI that sounds sure, and is wrong', text: 'A weak prompt invented a date, an offer and a denial. Busy agents could just hit send.' },
      idea: { img: 'copilot-idea.svg', title: 'No policy, no answer', text: 'The Copilot only drafts from approved policy. If the answer is not there, it asks a human.' },
      design: { a: 'copilot-before.svg', b: 'copilot-after.svg', la: 'In the policy', lb: 'Not in the policy', title: 'It answers, or it says it can\'t', start: 100, text: 'Tap the two buttons: a reply with its source, or no draft at all.' },
      result: { hero: '2 for 2', size: 3.7, title: 'It answered one and refused one. Both right.', text: 'A solo concept, built and tested in Salesforce.', stats: [['2 for 2', 'live cases handled correctly'], ['5', 'prompt templates'], ['2', 'working builds'], ['6', 'test scripts written']] }
    },
    {
      id: 'roomcraft', name: 'RoomCraft', kind: 'An app for planning your room', page: 'roomcraft-case-study.html',
      problem: { img: 'roomcraft-problem.jpg', title: '11 boxes before any fun', text: 'New users met a long form first, and 52% gave up right there.' },
      idea: { img: 'roomcraft-idea.jpg', title: 'Start with a style, not a tape measure', text: '18 interviews agreed: people begin with inspiration, not dimensions.' },
      design: { a: 'roomcraft-before.jpg', b: 'roomcraft-after.jpg', la: 'Wireframe', lb: 'Final', title: 'Pick a style, see your room', text: 'Drag to watch the wireframes become the finished app.' },
      result: { hero: '4.6★', size: 5.2, title: 'From 2.1 stars to 4.6', text: 'Six weeks after launch.', stats: [['4.6★', 'app store rating'], ['89%', 'finished the task'], ['15%', 'drop off'], ['+28%', '7 day retention']] }
    },
    {
      id: 'jobbrief', name: 'Jobbrief', kind: 'An AI job search tracker', page: 'jobtracker-case-study.html',
      problem: { img: 'jobbrief-problem.jpg', title: '40 rows and no idea what is next', text: 'Job seekers track everything in spreadsheets, and 60% still miss follow ups.' },
      idea: { img: 'jobbrief-idea.jpg', title: 'Let the app pick what matters today', text: 'AI scores every application and explains why, in plain words.' },
      design: { a: 'jobbrief-before.jpg', b: 'jobbrief-after.jpg', la: 'Wireframe', lb: 'Final', title: 'One screen, one next step', text: 'Drag to watch the wireframes become the finished app.' },
      result: { hero: '9.4/10', size: 4.2, title: 'Every tester said they would use it', text: 'A concept prototype, tested with 12 active job seekers.', stats: [['9.4/10', 'would use it'], ['91%', 'finished the task'], ['88%', 'trusted the AI score'], ['−64%', 'stress about what to do next']] }
    },
    {
      id: 'luxury', name: 'Luxury Furnishings', kind: 'A luxury furniture store', page: 'luxury-furnishings-case-study.html',
      problem: { img: 'luxury-problem.jpg', title: 'A luxury brand with a bargain bin website', text: 'It looked like any budget store, and 71% of carts were abandoned.' },
      idea: { img: 'luxury-idea.jpg', title: 'Inspire first, sell last', text: 'Shoppers browse by room, the way they would walk through a showroom.' },
      design: { a: 'luxury-before.jpg', b: 'luxury-after.jpg', la: 'Before', lb: 'After', title: 'The showroom, now online', text: 'Drag to compare the old site with the new one.' },
      result: { hero: '+23%', size: 5.2, title: 'More browsers became buyers', text: 'Three months after launch.', stats: [['+23%', 'conversion rate'], ['−41%', 'cart abandonment'], ['3.1×', 'room visualizer use'], ['+18%', 'average order value']] }
    }
  ];
  var STEPS = ['problem', 'idea', 'design', 'result'];
  var LABEL = { problem: 'Problem', idea: 'Idea', design: 'Design', result: 'Result' };
  var ICON = {
    left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };
  var doors = Array.prototype.slice.call(document.querySelectorAll('.cg-door'));
  if (!doors.length) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Build the room and the viewer ----------
     Both are added straight to <body>, never inside <main>: the page behind is made
     inert while the gallery is open, which would switch the gallery off too. */
  function art(room, i, step, n) {
    var d = room[step];
    var pic = step === 'result'
      ? '<span class="cg-num" style="--n:' + d.size + '">' + d.hero + '</span>'
      : '<img src="' + DIR + (d.img || d.b) + '" alt="">';
    return '<button type="button" class="cg-art ' + step + '" data-room="' + i + '" data-step="' + n + '" aria-label="' + LABEL[step] + ': ' + d.title + '. Look closer">' +
      '<span class="cg-pic">' + pic + '</span><span class="cg-tag"><i>' + (n + 1) + '</i>' + LABEL[step] + '</span></button>';
  }
  var walk = document.createElement('div');
  walk.className = 'cg-walk'; walk.hidden = true;
  walk.setAttribute('role', 'dialog'); walk.setAttribute('aria-modal', 'true'); walk.setAttribute('aria-label', 'Case study gallery');
  function buildWalk() {
    walk.innerHTML = '<div class="cg-scene"><div class="cg-room">' +
      ROOMS.map(function (r, i) {
        return '<div class="cg-wall" data-cg="' + r.id + '"><div class="cg-in"><div class="cg-sign"><b>' + r.name + '</b><span>' + r.kind + '</span></div>' +
          '<div class="cg-hang">' + STEPS.map(function (s, n) { return art(r, i, s, n); }).join('') + '</div></div><div class="cg-base"></div></div>';
      }).join('') + '<div class="cg-floor"></div><div class="cg-ceil"></div></div></div>' +
      '<div class="cg-entry" aria-hidden="true"><i></i><i></i></div>' +
      '<button type="button" class="cg-exit">Leave ' + ICON.close + '</button>' +
      '<div class="cg-bar"><button type="button" class="cg-round" data-turn="-1" aria-label="Previous room">' + ICON.left + '</button>' +
      '<div class="cg-map" role="group" aria-label="Rooms">' + ROOMS.map(function (r, i) { return '<button type="button" data-cg="' + r.id + '" data-go="' + i + '"><span>' + r.name + '</span></button>'; }).join('') + '</div>' +
      '<button type="button" class="cg-round" data-turn="1" aria-label="Next room">' + ICON.right + '</button></div>' +
      '<p class="cg-hint">Tap a picture. Swipe to change rooms.</p>';
  }
  var view = document.createElement('div');
  view.className = 'cg-view'; view.hidden = true;
  view.setAttribute('role', 'dialog'); view.setAttribute('aria-modal', 'true'); view.setAttribute('aria-labelledby', 'cgTitle');
  view.innerHTML = '<div class="cg-top"><div class="cg-steps" role="group" aria-label="Steps">' +
    STEPS.map(function (s, n) { return '<button type="button" data-step="' + n + '">' + LABEL[s] + '</button>'; }).join('') +
    '</div><button type="button" class="cg-round cg-x" aria-label="Back to the room">' + ICON.close + '</button></div>' +
    '<div class="cg-stage"><button type="button" class="cg-round cg-prev" aria-label="Previous picture">' + ICON.left + '</button><div class="cg-slot" style="display:contents"></div>' +
    '<button type="button" class="cg-round cg-next" aria-label="Next picture">' + ICON.right + '</button></div>' +
    '<div class="cg-cap" aria-live="polite"><h2 id="cgTitle"></h2><p></p><a class="cg-go">See the full case study</a></div>';

  var scene, room, walls, entry, hint, map, exit, built = false;
  var W = 0, H = 0, P = 0, D = 0, turn = 0, yaw = 0, pitch = 0, back = 0;
  var opener = null, behind = [], busy = false, busyT = 0, hintT = 0, pushed = false;

  function build() {
    built = true; buildWalk();
    document.body.appendChild(walk); document.body.appendChild(view);
    scene = walk.querySelector('.cg-scene'); room = walk.querySelector('.cg-room'); entry = walk.querySelector('.cg-entry');
    walls = Array.prototype.slice.call(walk.querySelectorAll('.cg-wall'));
    hint = walk.querySelector('.cg-hint'); exit = walk.querySelector('.cg-exit');
    map = Array.prototype.slice.call(walk.querySelectorAll('[data-go]'));
    bind();
  }

  /* ---------- Room ---------- */
  function size() {
    W = scene.clientWidth; H = scene.clientHeight;
    // The camera stands just outside the near wall, so no surface crosses the camera
    // plane while the room turns (that is what makes 3D rooms flicker in some browsers).
    D = W * 0.76;
    P = Math.round((D + W / 2) * (W < H ? 0.9 : 0.86));
    scene.style.perspective = P + 'px';
    room.style.setProperty('--W', W + 'px'); room.style.setProperty('--H', H + 'px');
    walls.forEach(function (el, i) { el.style.transform = 'rotateY(' + (-90 * i) + 'deg) translateZ(' + (-W / 2) + 'px)'; });
    room.querySelector('.cg-floor').style.transform = 'translateY(' + (H / 2) + 'px) rotateX(90deg)';
    room.querySelector('.cg-ceil').style.transform = 'translateY(' + (-H / 2) + 'px) rotateX(-90deg)';
    apply();
  }
  function apply() { room.style.transform = 'translateZ(' + Math.round(P - D - back) + 'px) rotateX(' + pitch.toFixed(2) + 'deg) rotateY(' + (turn * 90 + yaw).toFixed(2) + 'deg)'; }
  function at() { return ((turn % 4) + 4) % 4; }
  function setHash(h, push) {
    try { history[push ? 'pushState' : 'replaceState'](null, '', h || location.pathname + location.search); } catch (e) {}
  }
  function update() {
    var i = at();
    map.forEach(function (b, j) { b.setAttribute('aria-current', String(j === i)); });
    walls.forEach(function (el, j) { if (j === i) el.removeAttribute('inert'); else el.setAttribute('inert', ''); });
  }
  function go(n) {
    if (!n) return;
    turn += n; yaw = pitch = 0; busy = true; clearTimeout(busyT); busyT = setTimeout(function () { busy = false; }, 1100);
    apply(); update(); setHash('#room-' + ROOMS[at()].id);
  }
  function goTo(i) { var d = ((i - at()) % 4 + 4) % 4; go(d === 3 ? -1 : d); }

  function enter(i, push) {
    if (!built) build();
    opener = document.activeElement;
    walk.hidden = false; document.body.classList.add('cg-open');
    behind = Array.prototype.slice.call(document.body.children).filter(function (el) {
      return el !== walk && el !== view && !el.contains(walk) && !/^(SCRIPT|STYLE)$/.test(el.tagName) &&
        !el.classList.contains('cursor') && !el.classList.contains('cursor-ring') && !el.hasAttribute('inert');
    });
    behind.forEach(function (el) { el.setAttribute('inert', ''); });
    turn = i; yaw = pitch = 0; back = reduce ? 0 : scene.clientWidth * 0.9;
    walk.classList.add('entering'); room.style.transition = 'none';
    entry.setAttribute('data-cg', ROOMS[i].id); entry.classList.remove('open'); entry.hidden = reduce;
    size(); update(); hint.classList.remove('gone');
    room.getBoundingClientRect(); room.style.transition = '';
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      entry.classList.add('open'); back = 0; apply();
      setTimeout(function () { walk.classList.remove('entering'); entry.hidden = true; }, 1700);
    }); });
    clearTimeout(hintT); hintT = setTimeout(function () { hint.classList.add('gone'); }, 6000);
    pushed = !!push; setHash('#room-' + ROOMS[i].id, push);
    exit.focus({ preventScroll: true });
  }
  function leave(fromHistory) {
    if (!view.hidden) closeView();
    walk.hidden = true; document.body.classList.remove('cg-open');
    behind.forEach(function (el) { el.removeAttribute('inert'); }); behind = [];
    if (!fromHistory) { if (pushed) history.back(); else setHash(''); }
    pushed = false;
    if (opener && opener !== document.body && opener.focus) opener.focus({ preventScroll: true });
    else {
      // The door of this room may be filtered out: fall back to one that is showing
      var d = doors[at()];
      if (d.parentNode.hidden) d = document.querySelector('.cg-doors li:not([hidden]) .cg-door') || d;
      d.focus({ preventScroll: true });
    }
  }

  /* ---------- Viewer ---------- */
  var cur = 0, step = 0, countT = 0;
  function count(dd) {
    // Count the number up while keeping its sign, decimals and unit
    var full = dd.textContent, m = full.match(/^([^\d]*)(\d+(?:\.\d+)?)([%★×]?)$/);
    if (!m || reduce) return;
    var end = parseFloat(m[2]), dec = (m[2].split('.')[1] || '').length, t0 = performance.now(), id = countT;
    (function tick(t) {
      if (id !== countT) return;
      var k = Math.min(1, Math.max(0, (t - t0) / 900)); k = 1 - Math.pow(1 - k, 3);
      dd.textContent = k === 1 ? full : m[1] + (end * k).toFixed(dec) + m[3];
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  }
  function show() {
    var r = ROOMS[cur], s = STEPS[step], d = r[s], slot = view.querySelector('.cg-slot');
    countT++;
    view.setAttribute('data-cg', r.id);
    if (s === 'result') {
      slot.innerHTML = '<dl class="cg-stats">' + d.stats.map(function (x) { return '<div><dt>' + x[1] + '</dt><dd>' + x[0] + '</dd></div>'; }).join('') + '</dl>';
      slot.querySelectorAll('dd').forEach(count);
    } else if (s === 'design') {
      slot.innerHTML = '<div class="cg-show compare" style="--ar:2;--x:' + (d.start || 50) + '%"><img src="' + DIR + d.b + '" alt="' + r.name + ', ' + d.lb.toLowerCase() + '"><img class="top" src="' + DIR + d.a + '" alt="' + r.name + ', ' + d.la.toLowerCase() + '">' +
        '<input type="range" min="0" max="100" value="' + (d.start || 50) + '" aria-label="Compare: ' + d.la + ' and ' + d.lb + '"><span class="cg-line"></span><button type="button" class="cg-lab a" data-x="100">' + d.la + '</button><button type="button" class="cg-lab b" data-x="0">' + d.lb + '</button></div>';
      var box = slot.firstChild, range = box.querySelector('input'), labs = box.querySelectorAll('.cg-lab');
      var slide = function (x) {
        range.value = x; box.style.setProperty('--x', x + '%');
        labs[0].setAttribute('aria-pressed', String(x >= 95)); labs[1].setAttribute('aria-pressed', String(x <= 5));
      };
      slide(d.start || 50);
      range.addEventListener('input', function () { box.classList.remove('glide'); slide(+this.value); });
      labs.forEach(function (b) { b.addEventListener('click', function () { box.classList.add('glide'); slide(+b.dataset.x); }); });
    } else {
      slot.innerHTML = '<div class="cg-show" style="--ar:1.3333"><img src="' + DIR + d.img + '" alt="' + r.name + ': ' + LABEL[s].toLowerCase() + '"></div>';
    }
    view.querySelector('h2').textContent = d.title;
    view.querySelector('.cg-cap p').textContent = d.text;
    var link = view.querySelector('.cg-go'); link.href = r.page; link.setAttribute('aria-label', 'See the full ' + r.name + ' case study');
    view.querySelectorAll('[data-step]').forEach(function (b, n) { if (n === step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    piece().classList.add('seen');
  }
  function piece() { return walk.querySelector('.cg-art[data-room="' + cur + '"][data-step="' + step + '"]'); }
  function openView(i, n) {
    cur = i; step = n; hint.classList.add('gone'); show();
    view.hidden = false; walk.setAttribute('inert', '');
    requestAnimationFrame(function () { view.classList.add('on'); });
    view.querySelector('.cg-next').focus({ preventScroll: true });
  }
  function closeView() {
    countT++; view.classList.remove('on'); view.hidden = true; walk.removeAttribute('inert');
    piece().focus({ preventScroll: true });
  }
  // Next and Previous run through all four rooms, and the room behind turns to match
  function move(n) {
    step += n;
    if (step > 3) { step = 0; cur = (cur + 1) % 4; go(1); }
    if (step < 0) { step = 3; cur = (cur + 3) % 4; go(-1); }
    show();
  }

  /* ---------- Input ---------- */
  function trap(box, e) {
    var f = Array.prototype.slice.call(box.querySelectorAll('button, a[href], input')).filter(function (el) { return !el.closest('[inert]'); });
    var i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && (i === f.length - 1 || i < 0)) { e.preventDefault(); f[0].focus(); }
  }
  function bind() {
    exit.addEventListener('click', function () { leave(); });
    walk.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.turn) go(+b.dataset.turn);
      else if (b.dataset.go) goTo(+b.dataset.go);
      else if (b.dataset.step) openView(+b.dataset.room, +b.dataset.step);
    });
    view.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) { if (e.target.classList.contains('cg-stage')) closeView(); return; }
      if (b.classList.contains('cg-x')) closeView();
      else if (b.classList.contains('cg-prev')) move(-1);
      else if (b.classList.contains('cg-next')) move(1);
      else if (b.dataset.step) { step = +b.dataset.step; show(); }
    });
    document.addEventListener('keydown', function (e) {
      if (walk.hidden) return;
      var inView = !view.hidden, dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (e.key === 'Escape') { e.preventDefault(); if (inView) closeView(); else leave(); }
      else if (e.key === 'Tab') trap(inView ? view : walk, e);
      else if (dir && !(inView && e.target.type === 'range')) { e.preventDefault(); if (inView) move(dir); else go(dir); }
    });
    window.addEventListener('resize', function () { if (!walk.hidden) size(); });

    // Look around with the mouse, turn by dragging or swiping
    var sx = null, dragged = false, raf = 0;
    function soon() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; apply(); }); }
    scene.addEventListener('dragstart', function (e) { e.preventDefault(); });
    scene.addEventListener('pointerdown', function (e) { if (e.button === 0) { sx = e.clientX; dragged = false; } });
    scene.addEventListener('pointermove', function (e) {
      if (sx !== null) {
        var dx = e.clientX - sx;
        if (!dragged && Math.abs(dx) > 10) { dragged = true; walk.classList.add('dragging'); try { scene.setPointerCapture(e.pointerId); } catch (err) {} }
        if (dragged) { yaw = Math.max(-40, Math.min(40, dx / W * 80)); pitch = 0; soon(); }
      } else if (e.pointerType === 'mouse' && !reduce && !busy) {
        yaw = (e.clientX / W - .5) * 5; pitch = -(e.clientY / H - .5) * 2.5; soon();
      }
    });
    function end(e) {
      if (sx === null) return;
      var dx = e.clientX - sx; sx = null; walk.classList.remove('dragging');
      if (dragged) { if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); else { yaw = 0; apply(); } }
    }
    scene.addEventListener('pointerup', end); scene.addEventListener('pointercancel', end);
    scene.addEventListener('click', function (e) { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, true);

    // Trackpad: a sideways two-finger swipe turns the room
    var acc = 0, wheelT = 0;
    walk.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); acc += e.deltaX; clearTimeout(wheelT); wheelT = setTimeout(function () { acc = 0; }, 250);
      if (!busy && Math.abs(acc) > 60) { go(acc > 0 ? 1 : -1); acc = 0; }
    }, { passive: false });

    // Swipe between pictures, except on the slider
    var vx = null;
    view.addEventListener('touchstart', function (e) { vx = e.target.type === 'range' ? null : e.touches[0].clientX; }, { passive: true });
    view.addEventListener('touchend', function (e) {
      if (vx === null) return;
      var dx = e.changedTouches[0].clientX - vx; vx = null;
      if (Math.abs(dx) > 50) move(dx < 0 ? 1 : -1);
    });
  }

  function fromHash() { return ROOMS.map(function (r) { return '#room-' + r.id; }).indexOf(location.hash); }
  // Without JavaScript the doors are plain links to the case studies
  doors.forEach(function (a, i) {
    a.setAttribute('role', 'button');
    a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); enter(i, true); });
    a.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); enter(i, true); } });
  });
  // The browser's Back button leaves the gallery, and coming back from a case study returns to its room
  window.addEventListener('popstate', function () {
    var i = fromHash();
    if (i < 0) { if (!walk.hidden) leave(true); } else if (walk.hidden) enter(i, false); else goTo(i);
  });
  if (fromHash() >= 0) enter(fromHash(), false);
})();
