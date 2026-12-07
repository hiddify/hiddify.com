// The page the tools open. HD_LANG=en opens the English page (…/home-cinematic/en/index.html),
// anything else the Persian one. HD_BASE overrides the server root.
//   HD_LANG=en node tools/jump-test.mjs
export const LANG = process.env.HD_LANG === 'en' ? 'en' : 'fa';
export const ROOT = process.env.HD_BASE || 'http://127.0.0.1:8011/home-cinematic/';
export const PAGE = ROOT + (LANG === 'en' ? 'en/' : '') + 'index.html';
