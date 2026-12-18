/* docs/tiktok: "Get the app" points at the visitor's system; every tile gets its title under the picture;
   the search box and the chips filter the videos (subject from the title, language: Persian or English).
   Without the script the page still shows every video. */
(function () {
  var fa = (document.documentElement.lang || '').indexOf('fa') === 0;
  var ua = navigator.userAgent || '';
  var os = /android/i.test(ua) ? 'play' : /iphone|ipad|ipod/i.test(ua) ? 'ios' : /windows/i.test(ua) ? 'windows'
    : /mac os/i.test(ua) ? 'mac' : /linux/i.test(ua) ? 'linux' : null;
  var get = document.querySelector('[data-get-app]');
  if (get && os) get.href = 'https://app.hiddify.com/' + os;

  var grid = document.querySelector('.tiktok .grid');
  var clips = [].slice.call(document.querySelectorAll('.tiktok .tt-reels .post'));   // the TikToks themselves: no caption, both languages
  var tiles = [].slice.call(document.querySelectorAll('.tiktok .grid .post'));
  if (!grid || !tiles.length) return;
  var title = function (t) { return (t.getAttribute('title') || (t.querySelector('img') || {}).alt || ''); };
  var short = function (s) { return s.split(/[☀-➿\uD83C-\uDBFF|(]/)[0].replace(/\s+/g, ' ').trim() || s; };
  var full = grid.getAttribute('data-full') || '';
  tiles.forEach(function (t) {
    var im = t.querySelector('figure > img');
    if (im && !t.classList.contains('is-reel')) {
      var b = im.cloneNode(); b.className = 'ig-blur'; b.alt = ''; b.setAttribute('aria-hidden', 'true'); im.parentNode.insertBefore(b, im);
    }
    if (title(t)) {
      var c = document.createElement('div'); c.className = 'tt-cap';
      var x = document.createElement('b'); x.textContent = short(title(t)); c.appendChild(x);
      var y = document.createElement('span'); y.textContent = '▶ ' + (t.getAttribute('data-full') || full); c.appendChild(y);
      t.appendChild(c);
    }
  });

  var isFa = function (t) { return /[؀-ۿ]/.test(title(t)); };
  var subj = function (t) { return /منیجر|manager|پنل|panel|سرور|server|نصب هیدیفای روی|vultr|ovh|hetzner|oracle|docker|داکر/i.test(title(t)) ? 'manager' : 'app'; };
  var mine = function (t) { return !title(t).trim() || isFa(t) === fa; };
  var norm = function (s) { return (s || '').toLowerCase().replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[ً-ٰٟ‌]/g, '').replace(/ۀ/g, 'ه'); };
  var N = fa ? [['all', 'همه'], ['app', 'اپ هیدیفای'], ['manager', 'هیدیفای‌منیجر'], ['other', 'انگلیسی']]
             : [['all', 'All'], ['app', 'Hiddify app'], ['manager', 'Hiddify Manager'], ['other', 'Persian']];
  var chips = document.querySelector('.tiktok .ig-chips');
  var input = document.querySelector('[data-search]');
  var none = document.querySelector('.ttp-none');
  var key = 'all';
  var show = function () {
    var q = norm(input ? input.value.trim() : ''), n = 0;
    tiles.forEach(function (t) {
      // a search looks in both languages; the chips only when the box is empty
      var ok = q ? norm(title(t)).indexOf(q) >= 0
        : key === 'other' ? !mine(t) : mine(t) && (key === 'all' || subj(t) === key);
      t.hidden = !ok; if (ok) n++;
    });
    if (none) none.hidden = n > 0;
  };
  if (chips) {
    N.forEach(function (k) {
      var b = document.createElement('button'); b.type = 'button'; b.dataset.k = k[0]; b.textContent = k[1];
      b.setAttribute('aria-pressed', k[0] === 'all' ? 'true' : 'false'); chips.appendChild(b);
    });
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      chips.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      key = b.dataset.k; if (input) input.value = ''; show();
    });
    chips.hidden = false;
  }
  if (input) input.addEventListener('input', show);
  show();
})();
