// Ecosystem + ending. Scene: App and Manager on the same level, joined through Hiddify Core;
// then each one shows it also works on its own. Below: downloads, live stats, FAQ, footer.
export default async function init(ctx, el) {
  const { gsap, q } = ctx;
  const scene = el.querySelector('[data-scene]');
  if (scene) {        // the scene was removed from the page; this part only runs if it is put back
  const cards = [...el.querySelectorAll('[data-card]')];
  const links = [...el.querySelectorAll('[data-link]')];
  const core = el.querySelector('[data-core]');
  const solos = [...el.querySelectorAll('[data-solo]')];
  const ribbon = el.querySelector('[data-ribbon]');
  const video = ribbon.querySelector('video');

  // runners (light travelling along the wires); the pair and the solo wires share one speed
  [...links.map((l) => l.querySelector('i')), ...solos.map((s) => s.querySelector('.eco__wire'))]
    .forEach((w) => w.appendChild(document.createElement('em')));

  // ---- scroll story (starts while the scene slides in, so the first frame is never empty)
  // CSS variables are written by hand from one proxy object (exact, and cheap)
  const v = { link: 0, w0: 0, o0: 0, w1: 0, o1: 0 };
  const paint = () => {
    links.forEach((l) => l.style.setProperty('--p', v.link.toFixed(3)));
    solos[0].style.setProperty('--p', v.w0.toFixed(3)); solos[0].style.setProperty('--o', v.o0.toFixed(3));
    solos[1].style.setProperty('--p', v.w1.toFixed(3)); solos[1].style.setProperty('--o', v.o1.toFixed(3));
  };
  paint();
  const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: paint });
  // 0 - 0.36: the scene slides into view (cards rise, the core lights up); after that the stage is sticky
  tl.fromTo(cards, { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 0.16, stagger: 0.05, ease: 'power2.out' }, 0.08)
    .fromTo(core, { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.12, ease: 'back.out(1.6)' }, 0.24)
    .fromTo(ribbon, { opacity: 0.25 }, { opacity: 0.9, duration: 0.25 }, 0.2)
    .to(v, { link: 1, duration: 0.13, ease: 'power1.inOut' }, 0.37)   // the Hiddify pair
    .to(v, { w0: 1, duration: 0.07 }, 0.56)                           // the app alone
    .to(v, { o0: 1, duration: 0.06 }, 0.61)
    .to(v, { w1: 1, duration: 0.07 }, 0.74)                           // the manager alone
    .to(v, { o1: 1, duration: 0.06 }, 0.79)
    .to({}, { duration: 0.04 }, 0.96);
  ctx.scrub(scene, tl, { start: 'top 75%', onRefresh: paint });

  // ---- ribbon video: loaded only when the scene comes close, paused when it is away
  const useVideo = !q.reduced && q.tier !== 'low' && !q.saveData;
  let loaded = false;
  ctx.visible(scene, (on) => {
    scene.classList.toggle('is-on', on && !q.reduced);
    if (!useVideo) return;
    if (on && !loaded) {
      loaded = true;
      for (const [type, ext] of [['video/webm', 'webm'], ['video/mp4', 'mp4']]) {
        const s = document.createElement('source');
        s.type = type; s.src = `v/6b89795e4d/media/eco-ribbon.${ext}`;
        video.appendChild(s);
      }
      video.load();
    }
    if (on) video.play().catch(() => {}); else video.pause();
  }, '20% 0px');
  }

  // (the visitor's platform is marked in the download box by main.js at page start, so the page's height is
  // final before anyone jumps here)
  // (the stats moved to their own section: js/sections/stats.js)
}
