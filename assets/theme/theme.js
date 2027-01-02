/* The top bar's tools on article pages (same behaviour as the homepage, homepage/src/js/main.js):
   text size (kept as "hd-fs", shared with the homepage) and the GitHub stars of the organisation. */
(function () {
  var root = document.documentElement;
  var isFa = (root.lang || '').indexOf('fa') === 0;
  function fa(n) { return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); }

  // ---- the bar takes the narrow form (menu button) when its row overflows
  var bar = document.querySelector('.hx-top__in');
  function fitBar() {
    if (!bar) return;
    root.classList.remove('hx-compact');
    if (bar.scrollWidth > bar.clientWidth + 1) root.classList.add('hx-compact');
  }
  fitBar();
  addEventListener('resize', fitBar);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitBar);


  // ---- app version switch (articles that differ between app versions): [data-vtabs] buttons show one
  // .hx-ver[data-ver] block at a time. The choice is kept ("hd-app-ver", default the newest) and holds on every
  // page; a link to a heading inside the other version switches to it. Without the script both versions show.
  var vers = [].slice.call(document.querySelectorAll('.hx-ver[data-ver]'));
  if (vers.length) {
    var newest = vers.map(function (v) { return v.dataset.ver; }).sort().pop();
    var want = newest;
    try { want = localStorage.getItem('hd-app-ver') || newest; } catch (e) { /* private mode */ }
    var showVer = function (v, keep) {
      if (!vers.some(function (b) { return b.dataset.ver === v; })) v = newest;
      vers.forEach(function (b) { b.hidden = b.dataset.ver !== v; });
      document.querySelectorAll('[data-vtabs] [data-ver]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.ver === v ? 'true' : 'false'); });
      if (keep) try { localStorage.setItem('hd-app-ver', v); } catch (e) { /* private mode */ }
    };
    document.querySelectorAll('[data-vtabs]').forEach(function (bar) {
      bar.addEventListener('click', function (e) { var b = e.target.closest('[data-ver]'); if (b) showVer(b.dataset.ver, true); });
    });
    var fromHash = function () {
      var el = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      var box = el && el.closest('.hx-ver[data-ver]');
      if (box && box.hidden) { showVer(box.dataset.ver, false); setTimeout(function () { el.scrollIntoView(); }, 30); }
    };
    showVer(want, false);
    fromHash();
    addEventListener('hashchange', fromHash);
  }

  // ---- a link to a heading inside a content tab (e.g. a "Version 5" section) opens that tab first
  function openTabOf(id) {
    var el = id && document.getElementById(decodeURIComponent(id));
    if (!el) return;
    var block = el.closest('.tabbed-block');
    while (block) {
      var set = block.closest('.tabbed-set'), blocks = [].slice.call(block.parentNode.children);
      var input = set && set.querySelectorAll(':scope > input')[blocks.indexOf(block)];
      if (input && !input.checked) input.click();
      block = set && set.parentNode.closest('.tabbed-block');
    }
    setTimeout(function () { el.scrollIntoView(); }, 50);
  }
  if (location.hash) openTabOf(location.hash.slice(1));
  addEventListener('hashchange', function () { openTabOf(location.hash.slice(1)); });

  // ---- text size
  var STEPS = [90, 100, 110, 120, 130];
  var at = 1;
  try { var s = Number(localStorage.getItem('hd-fs')); if (STEPS.indexOf(s) >= 0) at = STEPS.indexOf(s); } catch (e) { /* private mode */ }
  var btns = [].slice.call(document.querySelectorAll('[data-fs]'));
  function paint() { btns.forEach(function (b) { b.disabled = Number(b.dataset.fs) < 0 ? at === 0 : at === STEPS.length - 1; }); }
  function apply() { root.style.setProperty('--hx-fs', String(STEPS[at] / 100)); }
  paint();
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      at = Math.min(STEPS.length - 1, Math.max(0, at + Number(b.dataset.fs)));
      try { localStorage.setItem('hd-fs', String(STEPS[at])); } catch (e) { /* private mode */ }
      apply(); paint();
      dispatchEvent(new Event('resize'));
    });
  });

  // ---- the copyright's last year follows the visitor's clock, so it never goes stale between builds
  var y = new Date().getFullYear();
  document.querySelectorAll('[data-year]').forEach(function (e) {
    if (y > 2025) e.textContent = isFa ? fa(y) : String(y);
  });

  // ---- GitHub stars (read once per visit; without it the pill shows only the GitHub mark)
  function show(v) {
    var m = String(v).toUpperCase().replace(/,/g, '').match(/^([\d.]+)\s*([KM])?$/);
    if (!m) return;
    var txt = isFa ? fa(m[1]).replace('.', '٫') + (m[2] ? ' ' + { K: 'هزار', M: 'میلیون' }[m[2]] : '') : m[1] + (m[2] || '');
    document.querySelectorAll('[data-stars]').forEach(function (b) { b.textContent = txt; b.parentNode.hidden = false; });
    fitBar();
  }
  var saved = '';
  try { saved = sessionStorage.getItem('hd-stars') || ''; } catch (e) { /* private mode */ }
  if (saved) show(saved);
  else fetch('https://img.shields.io/github/stars/hiddify?style=flat-square&label=', { mode: 'cors' })
    .then(function (r) { return r.ok ? r.text() : ''; })
    .then(function (svg) {
      var ts = new DOMParser().parseFromString(svg, 'image/svg+xml').querySelectorAll('text');
      var v = ts.length ? ts[ts.length - 1].textContent.trim() : '';
      if (!v) return;
      try { sessionStorage.setItem('hd-stars', v); } catch (e) { /* private mode */ }
      show(v);
    }).catch(function () {});
})();

/* drawer (phones): a swipe towards the drawer's own edge (right-to-left in Persian, left-to-right in
   English) goes back one menu level, like its back arrow; on the top level it closes the drawer */
(function () {
  var x0, y0, t0, side;
  document.addEventListener('touchstart', function (e) {
    side = e.target.closest && e.target.closest('.md-sidebar--primary');
    if (!side || e.touches.length !== 1) return;
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now();
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (!side) return;
    var d = document.getElementById('__drawer');
    if (!d || !d.checked) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    side = null;
    var rtl = document.documentElement.dir === 'rtl' || document.body.dir === 'rtl';
    if ((rtl ? -dx : dx) < 60 || Math.abs(dx) < 1.5 * Math.abs(dy) || Date.now() - t0 > 800) return;
    var open = null, depth = -1;
    document.querySelectorAll('.md-sidebar--primary input.md-nav__toggle:checked').forEach(function (i) {
      var n = 0, p = i;
      while ((p = p.parentElement)) if (p.classList.contains('md-nav')) n++;
      if (n > depth) { depth = n; open = i; }
    });
    if (open) { open.checked = false; open.dispatchEvent(new Event('change', { bubbles: true })); }
    else { d.checked = false; d.dispatchEvent(new Event('change', { bubbles: true })); }
  }, { passive: true });
})();
