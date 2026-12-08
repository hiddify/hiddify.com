// The visitor's system and the order the systems are shown in (the download chips of the app chapter and the
// devices of the cross chapter use the same one). ?os=android|ios|windows|macos|linux forces one (tests).
const BASE = ['ios', 'android', 'windows', 'macos', 'linux'];
const LEAD = { ios: ['ios', 'macos'], android: ['android', 'ios', 'windows'], macos: ['macos', 'ios'],
  windows: ['windows', 'android'], linux: ['linux', 'android'] };

export function currentOS() {
  const forced = new URLSearchParams(location.search).get('os');
  if (forced && LEAD[forced]) return forced;
  const ua = navigator.userAgent;
  // (an iPad says it is a Mac: a Mac with a touch screen is iOS)
  return /Android/i.test(ua) ? 'android' : /iPhone|iPad|iPod/i.test(ua) || (/Mac/i.test(ua) && navigator.maxTouchPoints > 1) ? 'ios'
    : /Windows/i.test(ua) ? 'windows' : /Mac/i.test(ua) ? 'macos' : /Linux|X11|CrOS/i.test(ua) ? 'linux' : '';
}

/** The visitor's own system first, then the one they most likely also own, then the rest. */
export function osOrder() {
  const lead = LEAD[currentOS()];
  return lead ? [...lead, ...BASE.filter((k) => !lead.includes(k))] : BASE.slice();
}
