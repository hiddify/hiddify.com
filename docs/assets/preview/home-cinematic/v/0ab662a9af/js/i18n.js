// The strings our scripts write (copy buttons, the menu button's label, units, the map's label).
// The build puts the ones of the page's language into <script type="application/json" id="hd-i18n">
// (keys "js.*" of src/i18n/<lang>.json); every t('js.…') used here must exist there, or the build stops.
const el = document.getElementById('hd-i18n');
const L = el ? JSON.parse(el.textContent) : {};
export const lang = (document.documentElement.lang || 'fa').slice(0, 2).toLowerCase();
export const isFa = lang === 'fa';
export const rtl = document.documentElement.dir === 'rtl';
export const t = (k) => (k in L ? L[k] : k);
const FA = '۰۱۲۳۴۵۶۷۸۹';
/** Digits of the page's language: Persian digits on the Persian page, Latin ones elsewhere. */
export const digits = (v) => (isFa ? String(v).replace(/\d/g, (d) => FA[d]) : String(v));
