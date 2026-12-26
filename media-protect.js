/* Discourages saving the pictures and videos, and lets a click on a video play it.
   This stops the easy ways only. No website can block screenshots, screen recording,
   or someone who opens the browser's developer tools. */
(function () {
  var MEDIA = 'img, video, picture, .cg-peek';
  var AREAS = '[data-view], .walkin, .viewer, .cg-walk, .video-box';

  /* Is there a picture or video under the pointer, even with something on top of it? */
  function onMedia(e) {
    var el = e.target;
    if (!el || !el.closest) return false;
    if (el.closest(MEDIA) || el.closest(AREAS)) return true;
    return document.elementsFromPoint(e.clientX, e.clientY).some(function (x) { return x.matches(MEDIA); });
  }

  /* No "Save image as" or "Save video as" menu, and no dragging a picture to the desktop.
     Right click still works on text and on ordinary links. */
  document.addEventListener('contextmenu', function (e) { if (onMedia(e)) e.preventDefault(); });
  document.addEventListener('dragstart', function (e) {
    var el = e.target;
    if (el && el.closest && (el.closest(MEDIA) || el.querySelector(MEDIA))) e.preventDefault();
  });

  /* No "Save page" shortcut, which would save every picture with the page. */
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 's') e.preventDefault();
  });

  function setUpVideo(video) {
    video.setAttribute('controlslist', 'nodownload noremoteplayback');
    video.disablePictureInPicture = true;
    video.disableRemotePlayback = true;

    var box = video.closest('.video-box'), button = box && box.querySelector('.video-play');
    if (!button) return;

    function play() { video.play().catch(function () {}); }
    function update() {
      var show = video.paused && !video.hidden;
      if (!show && document.activeElement === button) video.focus({ preventScroll: true });
      button.hidden = !show;
    }
    button.addEventListener('click', play);
    ['play', 'pause', 'ended', 'emptied'].forEach(function (name) { video.addEventListener(name, update); });

    /* While it plays, a mouse click on the picture pauses it. Some browsers already do this,
       so only step in when the browser did not. The bottom strip belongs to the controls. */
    var wasPaused = true;
    video.addEventListener('pointerdown', function () { wasPaused = video.paused; });
    video.addEventListener('click', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      if (e.clientY > video.getBoundingClientRect().bottom - 80) return;
      setTimeout(function () {
        if (video.paused !== wasPaused) return;
        if (wasPaused) play(); else video.pause();
      }, 0);
    });
    update();
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('video').forEach(setUpVideo);
  });

  /* Pause when the visitor leaves the tab. */
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) document.querySelectorAll('video').forEach(function (v) { v.pause(); });
  });
})();
