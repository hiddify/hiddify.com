/* docs/instagram: "Get the app" points straight at the visitor's system, and chips filter the videos
   (by subject from the title, and by language: Persian or English). Without the script everything still works. */
(function () {
  var fa = (document.documentElement.lang || '').indexOf('fa') === 0;
  var ua = navigator.userAgent || '';
  var os = /android/i.test(ua) ? ['play', fa ? 'برای اندروید' : 'for Android']
    : /iphone|ipad|ipod/i.test(ua) ? ['ios', fa ? 'برای آیفون' : 'for iPhone']
    : /windows/i.test(ua) ? ['windows', fa ? 'برای ویندوز' : 'for Windows']
    : /mac os/i.test(ua) ? ['mac', fa ? 'برای مک' : 'for macOS']
    : /linux/i.test(ua) ? ['linux', fa ? 'برای لینوکس' : 'for Linux'] : null;
  var get = document.querySelector('[data-get-app]');
  if (get && os) {
    get.href = 'https://app.hiddify.com/' + os[0];
    var s = get.querySelector('[data-get-app-os]');
    if (s) s.textContent = (fa ? 'رایگان، ' : 'Free, ') + os[1];
  }

  var tiles = [].slice.call(document.querySelectorAll('.instagram .post'));
  var chips = document.querySelector('.ig-chips');
  if (!tiles.length || !chips) return;
  var title = function (t) { return (t.getAttribute('title') || (t.querySelector('img') || {}).alt || ''); };
  var isFa = function (t) { return /[؀-ۿ]/.test(title(t)); };
  var subj = function (t) { return /منیجر|manager|پنل|panel|سرور|server|نصب هیدیفای روی|vultr|ovh|hetzner|oracle|docker|داکر/i.test(title(t)) ? 'manager' : 'app'; };
  var mine = function (t) { return !title(t).trim() || isFa(t) === fa; };   // hand-made tiles without a title always show
  var N = fa ? { app: 'اپ هیدیفای', manager: 'هیدیفای‌منیجر', other: 'ویدیوهای انگلیسی' } : { app: 'Hiddify app', manager: 'Hiddify Manager', other: 'Persian videos' };
  var all = fa ? 'همه' : 'All';
  var keys = [['all', all], ['app', N.app], ['manager', N.manager], ['other', N.other]];
  keys.forEach(function (k) {
    var b = document.createElement('button'); b.type = 'button'; b.dataset.k = k[0]; b.textContent = k[1];
    b.setAttribute('aria-pressed', k[0] === 'all' ? 'true' : 'false'); chips.appendChild(b);
  });
  var show = function (k) {
    tiles.forEach(function (t) {
      var ok = k === 'other' ? !mine(t) : mine(t) && (k === 'all' || subj(t) === k);
      t.hidden = !ok;
    });
  };
  chips.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    chips.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    show(b.dataset.k);
  });
  chips.hidden = false;
  show('all');
})();
