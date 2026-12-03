(function () {
  'use strict';
  var KEY = 'sixcut-gta6-tracker-v1';
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var state = load();

  function countDone(ids) { var n = 0; ids.forEach(function (i) { if (state[i]) n++; }); return n; }
  function idsOf(el) { var v = el.getAttribute('data-ids'); return v ? v.split(',').filter(Boolean) : []; }

  // Home page: per-card and overall progress
  var cards = document.querySelectorAll('.card[data-ids]');
  if (cards.length) {
    var tot = 0, done = 0;
    cards.forEach(function (c) {
      var ids = idsOf(c); if (!ids.length) return;
      var d = countDone(ids); tot += ids.length; done += d;
      var p = c.querySelector('[data-cprog]'); if (p) p.textContent = d + ' of ' + ids.length + ' checked';
    });
    var o = document.querySelector('[data-overall]');
    if (o && done > 0) { o.hidden = false; o.textContent = 'Your progress: ' + done + ' of ' + tot + ' items checked. Saved on this device only.'; }
  }

  // Tracker pages
  var t = document.querySelector('[data-tracker]');
  if (!t) return;
  var ids = idsOf(t);
  var boxes = t.querySelectorAll('input[type=checkbox][data-id]');
  var entries = t.querySelectorAll('.entry');
  var q = t.querySelector('[data-q]'), hideDone = t.querySelector('[data-hide-done]');
  var chips = t.querySelectorAll('[data-filter]');
  var filter = 'all';

  function progress() {
    var d = countDone(ids);
    t.querySelector('[data-ptext]').textContent = d + ' of ' + ids.length + ' checked';
    t.querySelector('[data-pfill]').style.width = (ids.length ? Math.round(d * 100 / ids.length) : 0) + '%';
  }
  function apply() {
    var term = (q.value || '').trim().toLowerCase(), shown = 0;
    entries.forEach(function (li) {
      var cb = li.querySelector('input[data-id]');
      var checked = cb && cb.checked;
      li.classList.toggle('done', !!checked);
      var ok = (filter === 'all' || li.getAttribute('data-status') === filter) &&
               (!term || li.getAttribute('data-search').indexOf(term) !== -1) &&
               !(hideDone.checked && checked);
      li.hidden = !ok; if (ok) shown++;
    });
    t.querySelectorAll('[data-group]').forEach(function (g) {
      g.hidden = !g.querySelector('.entry:not([hidden])');
    });
    t.querySelector('[data-empty]').hidden = shown !== 0;
    t.querySelector('[data-count]').textContent = 'Showing ' + shown + ' of ' + entries.length + ' entries';
  }

  boxes.forEach(function (b) {
    b.checked = !!state[b.getAttribute('data-id')];
    b.addEventListener('change', function () {
      if (b.checked) state[b.getAttribute('data-id')] = 1; else delete state[b.getAttribute('data-id')];
      save(state); progress(); apply();
    });
  });
  q.addEventListener('input', apply);
  hideDone.addEventListener('change', apply);
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      filter = c.getAttribute('data-filter');
      chips.forEach(function (x) { var on = x === c; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      apply();
    });
  });
  t.querySelector('[data-reset]').addEventListener('click', function () {
    if (!window.confirm('Clear every checkmark on this page?')) return;
    ids.forEach(function (i) { delete state[i]; });
    boxes.forEach(function (b) { b.checked = false; });
    save(state); progress(); apply();
  });
  progress(); apply();
})();
