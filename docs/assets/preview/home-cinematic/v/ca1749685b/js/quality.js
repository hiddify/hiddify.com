// Device capability + user preferences. Query overrides for testing:
//   ?tier=high|mid|low  ?webgl=0  ?rm=1 (reduced motion)  ?nointro  ?touch=1  ?lite=1|0 (light mode on / never)
// Light mode: a device that could not keep up (measured while scrolling, see main.js) is remembered for a
// day and gets the cheap version of every heavy effect from the start.
export function detect() {
  const qs = new URLSearchParams(location.search);
  const mm = (q) => matchMedia(q).matches;
  const reduced = qs.get('rm') === '1' || mm('(prefers-reduced-motion: reduce)');
  const touch = qs.get('touch') === '1' || mm('(hover: none) and (pointer: coarse)');
  const w = innerWidth;
  const mobile = w <= 640;
  const tablet = !mobile && w <= 1024;

  let webgl = false;
  if (qs.get('webgl') !== '0') {
    try {
      const c = document.createElement('canvas');
      webgl = !!c.getContext('webgl2');
    } catch (e) { /* no webgl */ }
  }

  const mem = navigator.deviceMemory || 8;
  const cores = navigator.hardwareConcurrency || 8;
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  let tier = 'high';
  if (mobile || tablet || mem <= 4 || cores <= 4) tier = 'mid';
  if (mem <= 2 || cores <= 2 || saveData) tier = 'low';
  if (touch && tier === 'high') tier = 'mid';          // a phone laid out wide (landscape) is still a phone
  // Old phones start in light mode, so there is no lag while the page is still measuring them:
  //  - Android: the browser says so (4 cores or fewer, or 4 GB of memory or less)
  //  - iPhone: iOS hides the hardware, but the screen sizes of the old models are known
  //    (375 or 414 pt wide: iPhone 6 to 11 and the XS / XR family; newer ones are 390, 393, 402, 430, 440)
  const sw = Math.min(screen.width, screen.height);
  const ios = /iPhone|iPod/.test(navigator.userAgent);
  const old = touch && ((ios && (sw <= 375 || sw === 414)) || (!ios && (cores <= 4 || mem <= 3)));
  if (qs.get('tier')) tier = qs.get('tier');
  let lite = qs.get('lite') === '1' || old;
  // (a new key: the first version of the measurement also flagged phones in Low Power Mode; those flags are dropped)
  try { localStorage.removeItem('hd-lite'); if (Date.now() - Number(localStorage.getItem('hd-lite2') || 0) < 864e5) lite = true; } catch (e) { /* private mode */ }
  if (qs.get('lite') === '0') lite = false;
  if (lite) tier = 'low';

  return {
    reduced, touch, mobile, tablet, webgl, tier, saveData, lite,
    liteLocked: qs.get('lite') === '0',
    dpr: Math.min(devicePixelRatio || 1, lite ? 1.25 : tier === 'high' ? 2 : 1.5),
    nointro: qs.has('nointro'),
  };
}
