/* Blog: filter chips, year dividers and the wide newest card on the list; reading bar, copy link and
   "more posts" (read from the list page) on a post. Without the script the list is a plain stack of cards. */
(function () {
  var fa = (document.documentElement.lang || '').indexOf('fa') === 0;

  // ---------- list
  var posts = [].slice.call(document.querySelectorAll('.md-content__inner > .hi-pc'));
  if (posts.length) {
    var grid = document.createElement('div'); grid.className = 'hi-blog';
    posts[0].parentNode.insertBefore(grid, posts[0]);
    var NAMES = fa ? { all: 'همه', app: 'اپ هیدیفای', manager: 'هیدیفای‌منیجر', story: 'داستان پروژه' }
                   : { all: 'All', app: 'Hiddify app', manager: 'Hiddify Manager', story: 'Our story' };
    var group = function (c) { return c === 'app' || c === 'manager' ? c : 'story'; };
    var digits = function (n) { return fa ? String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }) : String(n); };
    var count = { all: posts.length, app: 0, manager: 0, story: 0 };
    posts.forEach(function (p) { count[group(p.dataset.cat)]++; });
    var chips = document.createElement('div'); chips.className = 'hi-chips'; chips.setAttribute('role', 'group');
    ['all', 'app', 'manager', 'story'].forEach(function (k) {
      if (!count[k]) return;
      var b = document.createElement('button'); b.type = 'button'; b.dataset.k = k;
      b.setAttribute('aria-pressed', k === 'all' ? 'true' : 'false');
      b.innerHTML = NAMES[k] + ' <b>' + digits(count[k]) + '</b>';
      chips.appendChild(b);
    });
    grid.parentNode.insertBefore(chips, grid);
    var draw = function (k) {
      grid.innerHTML = '';
      var year = '', first = true;
      posts.forEach(function (p) {
        var show = k === 'all' || group(p.dataset.cat) === k;
        p.classList.remove('is-first');
        var nw = p.querySelector('.hi-new'); if (nw) nw.remove();
        if (!show) return;
        if (first) {
          p.classList.add('is-first');
          var t = document.createElement('span'); t.className = 'hi-new'; t.textContent = fa ? 'تازه‌ترین' : 'Latest';
          p.querySelector('.hi-pc__meta').prepend(t);
          first = false;
        } else if (p.dataset.y !== year) {
          var y = document.createElement('div'); y.className = 'hi-year'; y.textContent = p.dataset.y; grid.appendChild(y);
        }
        year = p.dataset.y;
        grid.appendChild(p);
      });
    };
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      chips.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      draw(b.dataset.k);
    });
    draw('all');
  }

  // ---------- post
  var post = document.querySelector('.hi-post');
  if (!post) return;
  var bar = document.querySelector('.hi-read');
  if (bar) {
    var tick = function () {
      var r = post.getBoundingClientRect(), h = r.height - innerHeight;
      bar.style.setProperty('--p', String(Math.max(0, Math.min(1, h > 0 ? -r.top / h : 1))));
    };
    addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick); tick();
  }
  var copy = post.querySelector('[data-copy-link]');
  if (copy) copy.addEventListener('click', function () {
    var done = function () { var t = copy.querySelector('b'), was = t.textContent; t.textContent = copy.dataset.done; setTimeout(function () { t.textContent = was; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(location.href.split('#')[0]).then(done, function () {});
  });
  // two other posts: the newer and the older one around this post (from the list page)
  var more = post.querySelector('.hi-post__more');
  if (more && window.fetch && window.DOMParser) {
    fetch(new URL(more.dataset.blogIndex, location.href)).then(function (r) { return r.ok ? r.text() : ''; }).then(function (html) {
      if (!html) return;
      var cards = [].slice.call(new DOMParser().parseFromString(html, 'text/html').querySelectorAll('.hi-pc'));
      var base = new URL(more.dataset.blogIndex, location.href);
      var here = location.pathname.replace(/index\.html$/, '');
      var i = cards.findIndex(function (c) { var a = c.querySelector('a'); return a && new URL(a.getAttribute('href'), base).pathname === here; });
      if (i < 0) return;
      var pick = [[cards[i - 1], fa ? 'پست تازه‌تر' : 'Newer post'], [cards[i + 1], fa ? 'پست قدیمی‌تر' : 'Older post']].filter(function (x) { return x[0]; });
      if (!pick.length) return;
      var list = more.querySelector('.hi-post__more-list');
      pick.forEach(function (x) {
        var c = document.importNode(x[0], true);
        c.querySelectorAll('[href],[src]').forEach(function (e) {
          ['href', 'src'].forEach(function (k) { var v = e.getAttribute(k); if (v && !/^(https?:|\/|#)/.test(v)) e.setAttribute(k, new URL(v, base).pathname); });
        });
        var s = document.createElement('small'); s.textContent = x[1];
        c.querySelector('.hi-pc__body').prepend(s);
        list.appendChild(c);
      });
      more.hidden = false;
    }).catch(function () {});
  }
})();
