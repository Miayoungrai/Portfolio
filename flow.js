/* Gentle motion: pointer light on cards, tilt on project cards, magnetic buttons. */
(function () {
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine || calm) return;

  var glow = '.skill-block,.cs-card,.cs-result,.glance-card,.about-cert';
  document.addEventListener('mousemove', function (e) {
    var el = e.target.closest && e.target.closest(glow);
    if (!el) return;
    var r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    el.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  document.querySelectorAll('.case-card').forEach(function (c) {
    c.addEventListener('mousemove', function (e) {
      var r = c.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = 'perspective(1000px) translateY(-6px) rotateX(' + (-y * 4) + 'deg) rotateY(' + (x * 5) + 'deg)';
    });
    c.addEventListener('mouseleave', function () { c.style.transform = ''; });
  });

  function magnet(el) {
    el.addEventListener('mousemove', function (e) {
      var r = el.getBoundingClientRect();
      var x = (e.clientX - (r.left + r.width / 2)) * .22, y = (e.clientY - (r.top + r.height / 2)) * .3;
      el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    });
    el.addEventListener('mouseleave', function () { el.style.transform = ''; });
  }
  document.querySelectorAll('.btn-primary,.btn-outline,.nav-social').forEach(magnet);
})();

/* Case study cards: clicking anywhere on a card opens its case study. */
(function () {
  document.querySelectorAll('.case-card').forEach(function (card) {
    var link = card.querySelector('a.case-link');
    if (!link) return;
    card.classList.add('is-clickable');
    card.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;
      if (window.getSelection && String(window.getSelection())) return;
      if (e.metaKey || e.ctrlKey) window.open(link.href, '_blank', 'noopener');
      else window.location.href = link.href;
    });
  });
})();
