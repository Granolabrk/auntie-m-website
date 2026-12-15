/* Equipment Search page: filters the equipment table as visitors type.
   Every word typed must appear in the row's brand, model or tags. Dashes, spaces and
   other punctuation are ignored, so "cdj3000" finds "CDJ-3000".
   Clicking a tag searches for that tag. A link like equipment-search.html?q=shure
   opens the page with that search filled in.
   To add or change equipment, edit the rows of the table in equipment-search.html. */
(function () {
  var input = document.getElementById('equipment-q');
  var clear = document.getElementById('equipment-clear');
  var count = document.getElementById('equipment-count');
  var empty = document.getElementById('equipment-empty');
  if (!input) return;
  var rows = Array.prototype.slice.call(document.querySelectorAll('.equipment-table tbody tr'));

  function squash(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, ''); }
  var index = rows.map(function (r) {
    var text = r.textContent.toLowerCase().replace(/\s+/g, ' ');
    return { row: r, text: text, squashed: squash(text) };
  });

  function filter() {
    var words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    var shown = 0;
    index.forEach(function (item) {
      var match = words.every(function (w) {
        var sw = squash(w);
        return item.text.indexOf(w) !== -1 || (sw && item.squashed.indexOf(sw) !== -1);
      });
      item.row.hidden = !match;
      if (match) shown++;
    });
    clear.hidden = !input.value;
    empty.hidden = shown !== 0;
    count.textContent = words.length
      ? shown + ' of ' + rows.length + ' listings match'
      : 'Showing all ' + rows.length + ' listings';
  }

  input.addEventListener('input', filter);
  clear.addEventListener('click', function () { input.value = ''; filter(); input.focus(); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && input.value) { input.value = ''; filter(); }
  });

  /* Tag buttons search for their tag. */
  document.querySelectorAll('.equipment-table .tag').forEach(function (tag) {
    tag.addEventListener('click', function () {
      input.value = tag.textContent;
      filter();
      input.scrollIntoView({ block: 'center' });
    });
  });

  var q = new URLSearchParams(location.search).get('q');
  if (q) input.value = q;
  filter();
})();
