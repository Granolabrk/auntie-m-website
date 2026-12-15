/* Gallery photo viewer.
   Clicking a card with data-gallery="name" opens a full-screen viewer with
   that gallery's photos. The photo lists live on each page in
   <script type="application/json" id="gallery-photos">. */
(function () {
  var dataEl = document.getElementById('gallery-photos');
  if (!dataEl) return;
  var galleries;
  try { galleries = JSON.parse(dataEl.textContent); } catch (e) { return; }

  var dialog = document.createElement('dialog');
  dialog.className = 'viewer';
  dialog.setAttribute('aria-label', 'Photo gallery');
  dialog.innerHTML =
    '<div class="viewer-top">' +
      '<p class="viewer-title"></p>' +
      '<p class="viewer-count" aria-live="polite"></p>' +
      '<button type="button" class="viewer-close" aria-label="Close gallery">&times;</button>' +
    '</div>' +
    '<div class="viewer-stage">' +
      '<button type="button" class="viewer-nav viewer-prev" aria-label="Previous photo">&larr;</button>' +
      '<img class="viewer-img" alt="">' +
      '<button type="button" class="viewer-nav viewer-next" aria-label="Next photo">&rarr;</button>' +
    '</div>';
  document.body.appendChild(dialog);

  var titleEl = dialog.querySelector('.viewer-title');
  var countEl = dialog.querySelector('.viewer-count');
  var img = dialog.querySelector('.viewer-img');
  var prevBtn = dialog.querySelector('.viewer-prev');
  var nextBtn = dialog.querySelector('.viewer-next');
  var photos = [];
  var index = 0;
  var opener = null;

  function show(i) {
    index = (i + photos.length) % photos.length;
    img.src = photos[index].src;
    img.alt = photos[index].alt || '';
    countEl.textContent = photos.length > 1 ? (index + 1) + ' / ' + photos.length : '';
    // Load the next photo early so paging feels instant.
    if (photos.length > 1) new Image().src = photos[(index + 1) % photos.length].src;
  }

  function open(name, card) {
    var g = galleries[name];
    if (!g || !g.photos || !g.photos.length) return;
    photos = g.photos;
    opener = card;
    titleEl.textContent = g.title || '';
    dialog.classList.toggle('viewer--single', photos.length < 2);
    show(0);
    dialog.showModal();
    document.documentElement.classList.add('viewer-open');
  }

  dialog.addEventListener('close', function () {
    document.documentElement.classList.remove('viewer-open');
    img.removeAttribute('src');
    if (opener) opener.focus();
  });

  document.querySelectorAll('[data-gallery]').forEach(function (card) {
    card.addEventListener('click', function (e) {
      e.preventDefault();
      open(card.getAttribute('data-gallery'), card);
    });
  });

  prevBtn.addEventListener('click', function () { show(index - 1); });
  nextBtn.addEventListener('click', function () { show(index + 1); });
  dialog.querySelector('.viewer-close').addEventListener('click', function () { dialog.close(); });

  // Clicking the dark area around the photo closes the viewer.
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog || e.target.classList.contains('viewer-stage')) dialog.close();
  });

  dialog.addEventListener('keydown', function (e) {
    if (photos.length < 2) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
  });

  // Swipe left or right on phones.
  var startX = null;
  img.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
  img.addEventListener('touchend', function (e) {
    if (startX === null || photos.length < 2) return;
    var dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1));
    startX = null;
  });
})();
