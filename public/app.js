
(function () {
 
  document.querySelectorAll('.flash').forEach(function (box) {
    var close = box.querySelector('button');
    if (close) close.addEventListener('click', function () { box.remove(); });
    if (box.classList.contains('success')) setTimeout(function () { box.remove(); }, 6000);
  });

  document.querySelectorAll('input[data-filter]').forEach(function (input) {
    var table = document.querySelector(input.getAttribute('data-filter'));
    var note = document.querySelector('[data-filter-count]');
    if (!table) return;
    input.addEventListener('input', function () {
      var q = input.value.trim().toLowerCase();
      var shown = 0;
      table.querySelectorAll('tbody tr').forEach(function (row) {
        var match = row.textContent.toLowerCase().indexOf(q) !== -1;
        row.hidden = !match;
        if (match) shown++;
      });
      if (note) note.textContent = shown + ' shown';
    });
  });

  var roleSelect = document.querySelector('[data-role-toggle]');
  if (roleSelect) {
    var sync = function () {
      document.querySelectorAll('[data-for]').forEach(function (box) {
        box.hidden = box.getAttribute('data-for').split(' ').indexOf(roleSelect.value) === -1;
      });
    };
    roleSelect.addEventListener('change', sync);
    sync();
  }

  var pw = document.querySelector('[data-password-rules]');
  if (pw) {
    var rules = document.querySelectorAll('[data-rule]');
    var tests = {
      length: function (v) { return v.length >= 8; },
      lower: function (v) { return /[a-z]/.test(v); },
      upper: function (v) { return /[A-Z]/.test(v); },
      digit: function (v) { return /\d/.test(v); },
      special: function (v) { return /[^A-Za-z0-9]/.test(v); }
    };
    pw.addEventListener('input', function () {
      rules.forEach(function (li) {
        li.classList.toggle('ok', tests[li.getAttribute('data-rule')](pw.value));
      });
    });
  }
})();
