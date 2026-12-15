/* On-page photo carousels.
   DJ Equipment Rentals: visitors click through with the arrows, the lines under
   the photo, the keyboard arrow keys, or a swipe on phones. It never auto-advances.
   Event Production ("Providing Solutions."): has data-autoplay="5000", so it
   changes photo every 5 seconds by itself, and pauses while the mouse is over it.
   To change the photos, edit the <img class="slideshow-slide"> tags in the page
   and keep one line button per photo. */
(function () {
  document.querySelectorAll('.slideshow').forEach(function (show) {
    var slides = show.querySelectorAll('.slideshow-slide');
    var dots = show.querySelectorAll('.slideshow-dots button');
    var count = show.querySelector('.slideshow-count');
    var frame = show.querySelector('.slideshow-frame');
    var prev = show.querySelector('.slideshow-prev');
    var next = show.querySelector('.slideshow-next');
    var delay = parseInt(show.getAttribute('data-autoplay'), 10) || 0;
    var index = 0;
    var timer = null;
    var paused = false;
    if (slides.length < 2) { show.classList.add('slideshow--single'); return; }

    function go(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach(function (s, n) {
        var on = n === index;
        s.classList.toggle('is-active', on);
        if (on) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
      });
      dots.forEach(function (d, n) {
        if (n === index) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
      });
      if (count) count.textContent = (index + 1) + ' / ' + slides.length;
      restart();
    }

    /* Auto-advance: restarts after every change, so a click always gets a full 5 seconds. */
    function restart() {
      if (!delay) return;
      clearTimeout(timer);
      if (!paused && !document.hidden) timer = setTimeout(function () { go(index + 1); }, delay);
    }
    function pause() { paused = true; clearTimeout(timer); }
    function resume() { paused = false; restart(); }

    if (prev) prev.addEventListener('click', function () { go(index - 1); });
    if (next) next.addEventListener('click', function () { go(index + 1); });
    dots.forEach(function (d, n) { d.addEventListener('click', function () { go(n); }); });

    show.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
    });

    var startX = null;
    frame.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    frame.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
      startX = null;
    });

    if (delay) {
      show.addEventListener('mouseenter', pause);
      show.addEventListener('mouseleave', resume);
      show.addEventListener('focusin', pause);
      show.addEventListener('focusout', function (e) { if (!show.contains(e.relatedTarget)) resume(); });
      document.addEventListener('visibilitychange', restart);
      restart();
    }
  });
})();
