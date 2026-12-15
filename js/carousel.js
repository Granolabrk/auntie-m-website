// Home page hero carousel.
// Shows the next photo every 6 seconds. Clicking a line under the button jumps to that photo.
(function () {
  var root = document.querySelector('.hero--carousel');
  if (!root) return;

  var slides = root.querySelectorAll('.slide');
  var dots = root.querySelectorAll('.hero-dots button');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DELAY = 6000;
  var current = 0;
  var timer = null;

  function show(index) {
    slides[current].classList.remove('is-active');
    dots[current].removeAttribute('aria-current');
    current = (index + slides.length) % slides.length;
    slides[current].classList.add('is-active');
    dots[current].setAttribute('aria-current', 'true');
  }

  // (Re)start the clock, so a clicked photo gets its full 6 seconds.
  function restart() {
    if (reduceMotion) return;
    clearInterval(timer);
    timer = setInterval(function () { show(current + 1); }, DELAY);
  }

  Array.prototype.forEach.call(dots, function (dot, i) {
    dot.addEventListener('click', function () {
      show(i);
      restart();
    });
  });

  restart();
})();
