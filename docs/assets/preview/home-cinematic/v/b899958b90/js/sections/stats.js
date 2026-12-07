// The numbers: the same shields / pepy badges the current homepage uses; the value is read out of the badge's SVG.
// Persian digits and units on the Persian page, Latin ones on an English page (the page's lang decides).
import { t, isFa, digits } from '../i18n.js';
const faDigits = (s) => digits(s).replace(/\./g, '٫');

export default async function init(ctx, el) {
  const fa = isFa;
  // -> { main, unit?, plus? }  e.g. "25M" -> 25 + M, "5M+" -> 5 + M + plus, "4.7 / 5" -> rating
  const parse = (v, f) => {
    let r = v.trim();
    if (f === 'compact') {
      const n = Number(r.replace(/\D/g, ''));
      if (n) r = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 0 }).format(n);
    }
    // a rating badge is written "5 / 4.4" for a right-to-left line: put the score first
    const m = r.match(/^\s*(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)\s*$/);
    if (m) {
      const a = Number(m[1]), b = Number(m[2]);
      const score = Math.min(a, b), of = Math.max(a, b);
      return { rating: [score.toFixed(1), String(of)] };
    }
    const c = r.toUpperCase().match(/^([\d.,]+)\s*([KMB])?\s*(\+)?$/);
    if (c) return { main: c[1], unit: c[2] || '', plus: !!c[3] };
    return { main: r.toUpperCase(), unit: '', plus: false };
  };
  const UNIT = { K: t('js.unit.K'), M: t('js.unit.M'), B: t('js.unit.B') };
  const show = (b, p) => {
    b.textContent = '';
    if (p.rating) {
      if (fa) { b.dir = 'rtl'; b.append(faDigits(p.rating[0])); const s = document.createElement('small'); s.textContent = ` ${t('js.rating.of')} ${faDigits(p.rating[1])}`; b.append(s); }
      else { b.dir = 'ltr'; b.textContent = `${p.rating[0]} / ${p.rating[1]}`; }
      return;
    }
    if (fa) {
      b.dir = 'rtl';
      b.append((p.plus ? '+' : '') + faDigits(p.main));
      if (p.unit) { const s = document.createElement('small'); s.textContent = UNIT[p.unit]; b.append(s); }
    } else { b.dir = 'ltr'; b.textContent = p.main + p.unit + (p.plus ? '+' : ''); }
  };
  const read = async (url) => {
    const r = await fetch(url, { mode: 'cors' });
    if (!r.ok) throw 0;
    const doc = new DOMParser().parseFromString(await r.text(), 'image/svg+xml');
    const t = [...doc.querySelectorAll('text')].pop();
    const v = t && t.textContent.trim();
    if (!v) throw 0;
    return v;
  };
  // "25M" / "269k" / "1,234" -> a number
  const toNumber = (v) => {
    const m = v.toUpperCase().replace(/,/g, '').match(/^([\d.]+)\s*([KMB])?/);
    if (!m) throw 0;
    return Number(m[1]) * ({ K: 1e3, M: 1e6, B: 1e9 }[m[2]] || 1);
  };
  const stats = el.querySelector('[data-stats]');
  const io = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return;
    io.disconnect();
    stats.querySelectorAll('[data-value]').forEach((b) => show(b, parse(b.dataset.value, '')));   // a fixed figure
    stats.querySelectorAll('[data-badge],[data-badge-sum]').forEach(async (b) => {
      try {
        if (b.dataset.badgeSum) {
          // several counters added up; if one of them cannot be read the tile is not shown (never a partial sum)
          const parts = await Promise.all(b.dataset.badgeSum.split('|').map(read));
          const total = parts.map(toNumber).reduce((x, y) => x + y, 0);
          show(b, parse(new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 0 }).format(total), ''));
          return;
        }
        const v = await read(b.dataset.badge);
        show(b, parse(v, b.dataset.format));
      } catch (e) {
        b.closest('.stats__stat').hidden = true; // no number, no tile: never show an invented value
      }
    });
  }, { rootMargin: '80% 0px' });
  io.observe(stats);
}
