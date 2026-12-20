/* Light / dark theme toggle. Loaded in <head> so the saved theme applies before first paint. */
(function () {
  var KEY = 'mia-theme';
  var root = document.documentElement;

  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  var start = saved();
  if (start !== 'light' && start !== 'dark') start = 'light';
  root.setAttribute('data-theme', start);

  var SUN = '<svg class="i-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg class="i-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/></svg>';

  function label(btn) {
    var light = root.getAttribute('data-theme') === 'light';
    btn.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
    btn.setAttribute('title', light ? 'Switch to dark mode' : 'Switch to light mode');
  }

  document.addEventListener('DOMContentLoaded', function () {
    /* Skip link: lets keyboard and screen reader users jump past the nav. */
    var main = document.getElementById('main');
    if (main && !root.classList.contains('embed')) {
      if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
      var skip = document.createElement('a');
      skip.className = 'skip-link'; skip.href = '#main'; skip.textContent = 'Skip to content';
      document.body.insertBefore(skip, document.body.firstChild);
    }
    var nav = document.querySelector('nav');
    if (!nav || nav.querySelector('.theme-toggle')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'theme-toggle';
    btn.innerHTML = MOON + SUN;
    label(btn);
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      save(next);
      label(btn);
    });
    var li = document.createElement('a');
    li.className = 'nav-social';
    li.href = 'https://www.linkedin.com/in/miayoungdesigns/';
    li.target = '_blank'; li.rel = 'noopener';
    li.setAttribute('aria-label', 'Mia on LinkedIn'); li.title = 'LinkedIn';
    li.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.2zM5.3 7.4a2.1 2.1 0 110-4.2 2.1 2.1 0 010 4.2zM7.1 20.5H3.6V9h3.5v11.5z"/></svg>';
    nav.appendChild(li);
    nav.appendChild(btn);

    /* Mobile menu: a button and a dropdown with the main links, shown at 900px and below. */
    var path = location.pathname.split('/').pop();
    var home = (path === '' || path === 'index.html');
    var base = home ? '' : 'index.html';
    var items = [['Home', home ? '#hero' : 'index.html'], ['About', 'about.html'], ['Projects', base + '#case-studies'], ['Skills', 'skills.html'], ['Contact', base + '#contact']];
    var burger = document.createElement('button');
    burger.type = 'button'; burger.className = 'nav-menu';
    burger.setAttribute('aria-label', 'Open menu'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-controls', 'navPanel');
    burger.innerHTML = '<span></span><span></span><span></span>';
    var panel = document.createElement('div');
    panel.className = 'nav-panel'; panel.id = 'navPanel';
    panel.innerHTML = items.map(function (it) {
      var cur = (it[1] === path) ? ' aria-current="page"' : '';
      return '<a href="' + it[1] + '"' + cur + '>' + it[0] + '</a>';
    }).join('');
    function setOpen(o) {
      var r = nav.getBoundingClientRect();
      panel.style.top = Math.max(0, r.bottom) + 'px';
      panel.classList.toggle('open', o);
      burger.classList.toggle('open', o);
      burger.setAttribute('aria-expanded', o ? 'true' : 'false');
      burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', function () { setOpen(!panel.classList.contains('open')); });
    panel.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    document.addEventListener('click', function (e) { if (panel.classList.contains('open') && !e.target.closest('.nav-panel, .nav-menu')) setOpen(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 900) setOpen(false); });
    nav.appendChild(burger);
    document.body.appendChild(panel);
  });
})();
