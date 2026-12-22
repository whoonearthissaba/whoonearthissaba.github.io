/* runs in <head> before first paint: language, loader / curtain state, test mode */
!function (d, w) {
  /* always the secure address on the real domain */
  if (w.location.protocol === 'http:' && /(^|\.)krialagroup\.online$/.test(w.location.hostname)) { w.location.replace('https://' + w.location.host + w.location.pathname + w.location.search + w.location.hash); return; }
  var r = d.documentElement, c = r.classList, q = w.location.search;
  var g = function (s, k) { try { return w[s].getItem(k); } catch (e) { return null; } };
  /* language: /en/ or /ru/ in the address wins, then ?lang=, then the visitor's last choice, else Georgian */
  var p = w.location.pathname.match(/\/(en|ru)\/[^\/]*$/), m = q.match(/[?&]lang=(ka|en|ru)\b/);
  var l = p ? p[1] : m ? m[1] : g('localStorage', 'kr-lang');
  if (l === 'ka' || l === 'en' || l === 'ru') r.lang = l;
  c.add('js');
  /* theme before first paint: every new visit opens in the light look; dark only lasts for the tab where the visitor switched it on */
  try { w.localStorage.removeItem('kr-theme2'); } catch (e) { /* private mode */ }
  var th = g('sessionStorage', 'kr-theme2');
  r.setAttribute('data-theme', th === 'dark' ? 'dark' : 'light');
  if (/[?&]test=1\b/.test(q)) {
    c.add('is-test'); w.__krErr = [];
    w.addEventListener('error', function (e) { w.__krErr.push(e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno); });
    return;
  }
  if (w.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (g('sessionStorage', 'kr-curtain')) c.add('is-curtain');
}(document, window);
