/* runs in <head> before first paint: language, loader / curtain state, test mode */
!function (d, w) {
  /* always the secure address on the real domain */
  if (w.location.protocol === 'http:' && /(^|\.)krialagroup\.online$/.test(w.location.hostname)) { w.location.replace('https://' + w.location.host + w.location.pathname + w.location.search + w.location.hash); return; }
  var r = d.documentElement, c = r.classList, q = w.location.search;
  var g = function (s, k) { try { return w[s].getItem(k); } catch (e) { return null; } };
  /* Google Tag Manager (GA4 inside): loads ONLY after the visitor accepts cookies. Never in tests, robots or local copies. */
  w.dataLayer = w.dataLayer || [];
  w.krGTM = function () {
    if (w.krGTM.on || /[?&]test=1\b/.test(q) || navigator.webdriver || !/(^|\.)krialagroup\.online$|\.github\.io$/.test(w.location.hostname)) return;
    w.krGTM.on = 1;
    var ok = 'granted';
    w.gtag = w.gtag || function () { w.dataLayer.push(arguments); };
    w.gtag('consent', 'default', { analytics_storage: ok, ad_storage: ok, ad_user_data: ok, ad_personalization: ok });
    w.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var s = d.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-MPKDD4XF';
    d.head.appendChild(s);
  };
  if (g('localStorage', 'kr-consent') === 'all') w.krGTM();
  /* language: /en/ or /ru/ in the address wins, then ?lang=, then the visitor's last choice, else Georgian */
  var p = w.location.pathname.match(/\/(en|ru)\/[^\/]*$/), m = q.match(/[?&]lang=(ka|en|ru)\b/);
  var l = p ? p[1] : m ? m[1] : g('localStorage', 'kr-lang');
  if (l === 'ka' || l === 'en' || l === 'ru') r.lang = l;
  c.add('js');
  setTimeout(function () { c.add('kr-built'); }, 4000); // safety net: never leave sections hidden if a script fails
  /* fonts: on a first visit they load right after the first paint (the text shows at once in the fallback font, then swaps,
     like Google Fonts did). Later pages in the same visit have them cached, so they are added straight away. */
  var bs = d.currentScript && d.currentScript.src;
  w.krFonts = function () {
    if (w.krFonts.on || !bs) return; w.krFonts.on = 1;
    var l = d.createElement('link'); l.rel = 'stylesheet'; l.href = bs.replace(/js\/boot\.js(\?[^#]*)?$/, 'css/fonts.css$1'); d.head.appendChild(l);
  };
  if (g('sessionStorage', 'kr-seen') || g('sessionStorage', 'kr-curtain')) w.krFonts();
  else setTimeout(w.krFonts, 4000); // first visit: app.js asks for the brand fonts once the first screen is painted; this is only the safety net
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
