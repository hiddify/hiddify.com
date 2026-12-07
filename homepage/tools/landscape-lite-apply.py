#!/usr/bin/env python3
"""One-off: (1) phones held sideways get the tested short-desktop composition through the viewport meta;
(2) old phones start in light mode (no lag in the first seconds), and light mode is lighter. Already applied."""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent


def sub(path, pairs):
    p = ROOT / path
    s = p.read_text()
    for a, b in pairs:
        assert a in s, (path, a[:70])
        s = s.replace(a, b, 1)
    p.write_text(s)


sub('src/shell.html', [
    ("(function(){var d=document.documentElement,s=location.search;",
     """(function(){var d=document.documentElement,s=location.search;
/* A phone held sideways is very short (about 390 px): no composition of this page fits that height. It gets
   the short-desktop composition instead, laid out about 620 px high and scaled down by the browser (viewport
   meta). Turning the phone changes the composition, so the page reloads (without the intro). */
var W=window,sc=W.screen||{},lo=Math.max(sc.width||0,sc.height||0),sh=Math.min(sc.width||0,sc.height||0);
var mq=W.matchMedia?W.matchMedia('(orientation: landscape)'):null,coarse=W.matchMedia&&W.matchMedia('(pointer: coarse)').matches;
function wide(){return !!(mq&&mq.matches&&coarse&&sh>0&&sh<=540&&!/[?&]novp/.test(s));}
var on=wide();
if(on){var m=document.querySelector('meta[name=viewport]');m.setAttribute('content','width='+Math.max(1180,Math.min(1500,Math.round(lo*620/sh)))+', viewport-fit=cover');d.classList.add('vp-wide');}
if(mq){var turn=function(){if(wide()!==on){try{sessionStorage.setItem('hd-turn','1');}catch(e){}location.reload();}};mq.addEventListener?mq.addEventListener('change',turn):mq.addListener(turn);}
try{if(sessionStorage.getItem('hd-turn')){sessionStorage.removeItem('hd-turn');d.classList.add('intro-seen');}}catch(e){}"""),
])

sub('src/js/quality.js', [
    ("  if (mem <= 2 || cores <= 2 || saveData) tier = 'low';",
     "  if (mem <= 2 || cores <= 2 || saveData) tier = 'low';\n"
     "  if (touch && tier === 'high') tier = 'mid';          // a phone laid out wide (landscape) is still a phone\n"
     "  // Old phones start in light mode, so there is no lag while the page is still measuring them:\n"
     "  //  - Android: the browser says so (4 cores or fewer, or 4 GB of memory or less)\n"
     "  //  - iPhone: iOS hides the hardware, but the screen sizes of the old models are known\n"
     "  //    (375 or 414 pt wide: iPhone 6 to 11 and the XS / XR family; newer ones are 390, 393, 402, 430, 440)\n"
     "  const sw = Math.min(screen.width, screen.height);\n"
     "  const ios = /iPhone|iPod/.test(navigator.userAgent);\n"
     "  const old = touch && ((ios && (sw <= 375 || sw === 414)) || (!ios && (cores <= 4 || mem <= 3)));"),
    ("  let lite = qs.get('lite') === '1';", "  let lite = qs.get('lite') === '1' || old;"),
])

sub('src/js/main.js', [
    ("// ---- the measurement: frames drawn while the page is being scrolled. If, out of the last 50 of them, 17 took\n// longer than 28 ms (under ~36 fps), the device cannot keep up: switch to light mode.",
     "// ---- the measurement: frames drawn while the page is being scrolled. If, out of the last 40 of them, 12 took\n// longer than 25 ms (under 40 fps), the device cannot keep up: switch to light mode."),
    ("  const win = new Uint8Array(50);", "  const win = new Uint8Array(40);"),
    ("      const s = dt > 28 ? 1 : 0;\n      slow += s - win[n]; win[n] = s; n = (n + 1) % 50; seen++;\n      if (seen >= 50 && slow >= 17) { goLite(); return; }",
     "      const s = dt > 25 ? 1 : 0;\n      slow += s - win[n]; win[n] = s; n = (n + 1) % 40; seen++;\n      if (seen >= 40 && slow >= 12) { goLite(); return; }"),
])

# light mode: the hero's stream at half rate too
sub('src/js/sections/hero.js', [
    ("  function tick(time) {\n    stream.draw(time, st);",
     "  let odd = false;\n  function tick(time) {\n    // light mode: the stream is drawn every other frame (it moves slowly enough for that)\n    if (!q.lite || (odd = !odd)) stream.draw(time, st);"),
])

p = ROOT / 'src/css/base.css'
p.write_text(p.read_text() + """.lite .core__thread{filter:none}
.lite .hero__dash>:first-child{animation:none}
/* light mode: big soft shadows are the most expensive thing to composite on an old GPU */
.lite .hd-win,.lite .features__in{box-shadow:0 0 0 1px rgba(30,41,90,.14),0 18px 30px -18px rgba(7,11,31,.35)}
.lite .ph{box-shadow:inset 0 0 0 1px rgba(255,205,215,.34),inset 0 0 0 3.5px #2a0c14,0 18px 30px -18px rgba(31,7,14,.45)}
""")
print('applied')
