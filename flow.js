/* Gentle motion: pointer light on cards, magnetic buttons. */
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
