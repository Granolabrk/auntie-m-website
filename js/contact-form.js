/* Contact page quote form.
   Sends the form to FormSubmit in the background (no page change) and shows a
   message under the button. Without JavaScript the form posts normally. */
(function () {
  var form = document.getElementById('quote-form');
  if (!form || !window.fetch || !window.FormData) return;

  var status = document.getElementById('form-status');
  var button = form.querySelector('button[type="submit"]');
  var buttonHTML = button.innerHTML;

  function show(message, kind) {
    status.textContent = message;
    status.className = 'form-status is-' + kind;
    status.hidden = false;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var data = {};
    new FormData(form).forEach(function (value, key) { data[key] = value; });

    // A filled-in trap field means a spam bot: pretend it worked, send nothing.
    if (data._honey) {
      show('Thank you! We’ll get back to you as soon as we can.', 'success');
      return;
    }

    button.disabled = true;
    button.textContent = 'Sending…';
    status.hidden = true;

    fetch(form.getAttribute('data-ajax'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    })
      .then(function (response) { return response.json(); })
      .then(function (result) {
        if (String(result.success) === 'true') {
          form.reset();
          show('Thank you! Your request was sent. We’ll get back to you as soon as we can.', 'success');
        } else if (/activat/i.test(result.message || '')) {
          // Only happens before the form is activated (one-time setup).
          show('This form is almost ready: check the info@auntiem.com inbox for the “Activate Form” email from FormSubmit and click its link.', 'error');
        } else {
          throw new Error(result.message || 'Not sent');
        }
      })
      .catch(function () {
        show('Sorry, your request could not be sent. Please try again, or call us at 626.308.9774.', 'error');
      })
      .then(function () {
        button.disabled = false;
        button.innerHTML = buttonHTML;
      });
  });
})();
