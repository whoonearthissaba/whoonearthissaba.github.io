/* Kriala Group · site engine
   layout (header, contact menu, footer, mobile bar) · KA/EN/RU switcher · curtain page transitions
   smooth scroll · reveals · house room-builder hero · services grid · calculator · before/after · FAQ · forms · cookie */
(function () {
  'use strict';
  const KR = window.KR, DICT = window.KR_I18N || {};
  const root = document.documentElement;
  const PAGE = root.dataset.page || 'home';
  const TEST = root.classList.contains('is-test');
  const REDUCE = (TEST && !/[?&]motion=1\b/.test(location.search)) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const safe = fn => { try { return fn(); } catch (e) { return null; } };
  const ls = { get: k => safe(() => localStorage.getItem(k)), set: (k, v) => safe(() => localStorage.setItem(k, v)) };
  const ss = { get: k => safe(() => sessionStorage.getItem(k)), set: (k, v) => safe(() => sessionStorage.setItem(k, v)), del: k => safe(() => sessionStorage.removeItem(k)) };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  /* ---------- test-mode error overlay ---------- */
  const errors = (window.__krErr || []).slice();
  function report(msg) {
    errors.push(msg);
    if (!TEST || !document.body) return;
    let box = $('#kr-errors');
    if (!box) { box = document.createElement('pre'); box.id = 'kr-errors'; box.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:9999;background:#a3402e;color:#fff;font:12px/1.4 monospace;padding:8px;margin:0;white-space:pre-wrap;max-height:40vh;overflow:auto'; document.body.appendChild(box); }
    box.textContent = errors.join('\n');
  }
  window.addEventListener('error', e => report('JS: ' + e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno));
  window.addEventListener('unhandledrejection', e => report('Promise: ' + (e.reason && e.reason.message || e.reason)));

  /* ---------- i18n ---------- */
  const LANGS = ['ka', 'en', 'ru'];
  const LANG_SHORT = { ka: 'ქა', en: 'EN', ru: 'РУ' };
  const LANG_NAME = { ka: 'ქართული', en: 'English', ru: 'Русский' };
  const LOCALE = { ka: 'ka-GE', en: 'en-GB', ru: 'ru-RU' };
  let lang = DICT[root.lang] ? root.lang : 'ka';
  const qLang = (location.search.match(/[?&]lang=(ka|en|ru)\b/) || [])[1];
  if (qLang) ls.set('kr-lang', qLang);
  const missing = new Set();
  const fill = (str, vars) => vars ? String(str).replace(/\{(\w+)\}/g, (m, k) => vars[k] != null ? vars[k] : m) : str;
  function t(key, vars) {
    let v = DICT[lang] && DICT[lang][key];
    if (v == null) {
      if (TEST && !missing.has(lang + key)) { missing.add(lang + key); report('missing ' + lang + ': ' + key); }
      v = (DICT.en && DICT.en[key]) != null ? DICT.en[key] : (DICT.ka && DICT.ka[key]);
    }
    if (v == null) return TEST ? key : ''; // a visitor never sees a raw key like book.email
    if (typeof v === 'string' && v.indexOf('{year}') > -1) v = v.split('{year}').join(String(tbYear()));
    return typeof v === 'string' ? fill(v, vars) : v;
  }
  /* year in Tbilisi time (UTC+4, no daylight saving) */
  function tbYear() { return new Date(Date.now() + 4 * 3600000).getUTCFullYear(); }
  (function yearTick() { const y = tbYear(), next = Date.UTC(y + 1, 0, 1) - 4 * 3600000, ms = next - Date.now() + 500; if (ms < 2e9) setTimeout(() => { document.querySelectorAll('[data-i18n="footer.rights"]').forEach(el => { el.textContent = t('footer.rights'); }); yearTick(); }, ms); })();
  function varsOf(el) {
    const spec = el.dataset.vars;
    if (!spec) return null;
    const o = {};
    spec.split(',').forEach(p => { const [k, src] = p.split('='); o[k] = KR[src] != null ? KR[src] : (KR.contact[src] != null ? KR.contact[src] : src); });
    return o;
  }
  function splitWords(el) {
    let i = 0;
    const walk = node => {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            const inner = document.createElement('span'); inner.style.setProperty('--i', i++); inner.textContent = p;
            w.appendChild(inner); frag.appendChild(w);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && !n.classList.contains('w')) walk(n);
      });
    };
    walk(el);
  }
  function applyI18n(scope = document) {
    $$('[data-i18n]', scope).forEach(el => {
      const v = t(el.dataset.i18n, varsOf(el));
      if (el.hasAttribute('data-html')) el.innerHTML = v; else el.textContent = v;
    });
    $$('[data-i18n-attr]', scope).forEach(el => el.dataset.i18nAttr.split(';').forEach(p => { const [a, k] = p.split(':'); el.setAttribute(a, t(k)); }));
    $$('[data-i18n-list]', scope).forEach(el => {
      const arr = t(el.dataset.i18nList), vars = varsOf(el);
      el.innerHTML = (Array.isArray(arr) ? arr : []).map(x => `<li>${el.hasAttribute('data-check') ? ICON.check : ''}<span>${esc(fill(x, vars))}</span></li>`).join('');
    });
    $$('[data-rate]', scope).forEach(el => { const sv = KR.services[el.dataset.rate]; el.textContent = t('rate.' + sv.unit, { p: sv.rate }); });
    $$('[data-err-key]', scope).forEach(b => { b.textContent = t(b.dataset.errKey, JSON.parse(b.dataset.errVars || '{}')); });
    $$('.split', scope).forEach(splitWords);
  }
  const langFns = [];
  function onLang(fn) { langFns.push(fn); }
  function setMeta() {
    /* the browser tab shows the brand + what we do, in the visitor's language (also what Google shows as the result's headline) */
    document.title = DICT[lang]['meta.' + PAGE + '.title'] ? t('meta.' + PAGE + '.title') : (lang === 'ka' ? 'კრიალა ჯგუფი' : 'Kriala Group');
    const d = $('meta[name="description"]'); if (d && DICT[lang]['meta.' + PAGE + '.desc']) d.content = t('meta.' + PAGE + '.desc');
    const ot = $('meta[property="og:title"]'); if (ot) ot.content = t('meta.' + PAGE + '.title');
    syncUrl();
  }
  /* keep the address in step with the language (Georgian at /, English at /en/, Russian at /ru/),
     so a reload, a shared link or the back button keep the visitor's language. No page reload. */
  function syncUrl() {
    if (PAGE === '404' || !/^https?:$/.test(location.protocol) || !window.history || !history.replaceState) return;
    const m = location.pathname.match(/^(.*?\/)(?:(en|ru)\/)?([^/]*)$/); if (!m) return;
    if ((m[2] || 'ka') === lang) return;
    const qs = location.search.replace(/([?&])lang=(ka|en|ru)&?/, '$1').replace(/[?&]$/, '');
    safe(() => history.replaceState(history.state, '', m[1] + (lang === 'ka' ? '' : lang + '/') + m[3] + qs + location.hash));
  }
  function setLang(l, instant) {
    if (!DICT[l] || l === lang) return;
    if (!instant && !REDUCE && ready.done) {
      /* a painted cloud rolls across with a little bird carrying the new language's name;
         the texts swap while the cloud covers the page, then the new words rise in as it rolls away */
      // taps during the cloud are remembered: the last one wins once the cloud has passed
      if (setLang.busy) { setLang.pending = l; $$('.langs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l))); langPill(); return; }
      setLang.busy = true; setLang.pending = null;
      $$('.langs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l))); langPill();
      langCloud(l);
      setTimeout(() => {
        setLang(l, true);
        root.classList.add('is-lang-in'); setTimeout(() => root.classList.remove('is-lang-in'), 650);
      }, 470);
      setTimeout(() => {
        setLang.busy = false; const p = setLang.pending; setLang.pending = null;
        if (p && p !== lang) setLang(p);
        else $$('.langs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang))), langPill();
      }, 1050);
      return;
    }
    lang = l; root.lang = l; ls.set('kr-lang', l);
    langFns.forEach(fn => fn());
    applyI18n();
    $$('.langs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    langPill();
    contactLinks(); setMeta();
    document.dispatchEvent(new CustomEvent('kr:lang', { detail: l }));
  }

  /* language pill: one dark bubble that slides under the active language */
  function langPill() {
    $$('.langs').forEach(g => {
      const b = $('button[aria-pressed="true"]', g);
      if (!b || !b.offsetWidth) return;
      g.style.setProperty('--lx', b.offsetLeft + 'px'); g.style.setProperty('--lw', b.offsetWidth + 'px'); g.classList.add('has-pill');
    });
  }
  /* language-change cloud: a puffy painted cloud band (day: white, night: navy with stars) + a bird with a name ribbon */
  function langCloud(l) {
    const NAME = { ka: 'ქართული', en: 'English', ru: 'Русский' };
    const ys = [0, 110, 220, 330, 440, 550, 660, 770, 880, 990];
    const edge = (cls, side) => `<svg class="lc-edge lc-edge--${side} ${cls}" viewBox="0 0 300 1000" preserveAspectRatio="none">${ys.map((y, i) => `<circle cx="${side === 'l' ? 300 - (34 + (i % 2) * 30) : 34 + (i % 2) * 30}" cy="${y}" r="${88 + (i % 3) * 16}"/>`).join('')}</svg>`;
    const stars = [[14, 16], [30, 44], [46, 22], [60, 64], [74, 30], [24, 78], [52, 88], [86, 14]]
      .map(s => `<svg class="lc-star" style="left:${s[0]}%;top:${s[1]}%" viewBox="0 0 24 24"><path d="${SPARK}"/></svg>`).join('');
    /* little painted extras riding on the cloud: a rainbow (day) or a moon (night), soft hills with tiny houses, a small flock */
    const birdSm = '<svg viewBox="-24 -14 48 28"><path class="lc-wing" d="M-20 2Q-10-10 0 2Q10-10 20 2" fill="none" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const deco = `<svg class="lc-deco" viewBox="0 0 400 220" aria-hidden="true">
        <g class="lc-rainbow" fill="none" stroke-linecap="round"><path d="M40 200a160 160 0 0 1 320 0" stroke="#F4B4A6" stroke-width="16"/><path d="M58 200a142 142 0 0 1 284 0" stroke="#F6D58B" stroke-width="16"/><path d="M76 200a124 124 0 0 1 248 0" stroke="#B9DDB0" stroke-width="16"/><path d="M94 200a106 106 0 0 1 212 0" stroke="#AFD3EE" stroke-width="16"/></g>
        <g class="lc-puff"><ellipse cx="52" cy="200" rx="46" ry="20"/><ellipse cx="22" cy="206" rx="26" ry="14"/><ellipse cx="348" cy="200" rx="46" ry="20"/><ellipse cx="380" cy="206" rx="26" ry="14"/></g>
        <g class="lc-moon"><circle cx="200" cy="96" r="54" fill="#FFF1C4"/><circle cx="226" cy="78" r="50" class="lc-moonbite"/><circle cx="176" cy="104" r="5" fill="#EAD9A6"/><circle cx="190" cy="128" r="3.5" fill="#EAD9A6"/></g>
      </svg>`;
    const house = (x, s, i) => `<g transform="translate(${x} 150) scale(${s})"><rect x="-16" y="-26" width="32" height="26" class="lc-hw"/><path d="M-21 -24L0 -42 21 -24Z" class="lc-hr"/><rect x="-5" y="-14" width="10" height="14" class="lc-hd"/><rect class="lc-win" style="--i:${i}" x="6" y="-20" width="7" height="7"/></g>`;
    const hills = `<svg class="lc-hills" viewBox="0 0 1000 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <path class="lc-h2" d="M0 90C160 40 300 50 470 82S800 120 1000 70V160H0Z"/><path class="lc-h1" d="M0 124C200 92 380 100 560 122S860 140 1000 118V160H0Z"/>
        ${house(380, 1, 0)}${house(430, .8, 1)}${house(612, .9, 2)}<g transform="translate(700 126)"><rect x="-3" y="0" width="6" height="22" class="lc-hd"/><ellipse cy="-6" rx="16" ry="18" class="lc-tree"/></g>
      </svg>`;    const el = document.createElement('div');
    el.className = 'lcloud'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<div class="lcloud__c"><div class="lc-band lc-back">${edge('', 'l')}${edge('', 'r')}</div><div class="lc-band lc-front">${edge('', 'l')}${edge('', 'r')}${stars}${deco}${hills}</div></div>
      <div class="lcloud__flock">${birdSm}${birdSm}</div>
      <div class="lcloud__bird"><svg viewBox="-24 -14 48 28"><path class="lc-wing" d="M-20 2Q-10-10 0 2Q10-10 20 2" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg><i class="lcloud__str"></i><span class="lcloud__tag" lang="${l}">${NAME[l]}</span><span class="lcloud__trail">${[0, 1, 2].map(i => `<svg style="--i:${i}" viewBox="0 0 24 24"><path d="${SPARK}"/></svg>`).join('')}</span></div>`;
    document.body.appendChild(el); setTimeout(() => el.remove(), 1150);
  }
  /* a little burst of sparkles from the language you tapped */
  function langBurst(btn) {
    if (REDUCE || !btn) return;
    const r = btn.getBoundingClientRect(), box = document.createElement('span');
    box.className = 'lburst'; box.setAttribute('aria-hidden', 'true');
    box.style.left = (r.left + r.width / 2) + 'px'; box.style.top = (r.top + r.height / 2) + 'px';
    box.innerHTML = [0, 60, 120, 180, 240, 300].map((a, i) => `<i style="--a:${a + 15}deg;--d:${(i % 3) * 40}ms;--c:${['#F2C46D', '#7CD39A', '#8FC6EE'][i % 3]}">${spark()}</i>`).join('');
    document.body.appendChild(box); setTimeout(() => box.remove(), 900);
  }

  /* ---------- icons & art ---------- */
  const I = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
  const SPARK = 'M12 0c.9 7.2 4.8 11.1 12 12-7.2.9-11.1 4.8-12 12-.9-7.2-4.8-11.1-12-12C7.2 11.1 11.1 7.2 12 0z';
  const spark = (cls = '', style = '') => `<svg viewBox="0 0 24 24" class="${cls}" style="${style}" aria-hidden="true" focusable="false"><path d="${SPARK}"/></svg>`;
  const ICON = {
    roller: I('<rect x="3" y="3" width="14" height="6" rx="2"/><path d="M17 6h3v5h-8v3"/><rect x="10" y="14" width="4" height="7" rx="1"/>'),
    home: I('<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>'),
    glass: I('<path d="M7 3h10l-1.2 7.2a3.8 3.8 0 0 1-7.6 0Z"/><path d="M12 14v6M8.5 21h7"/><path d="M19.5 4.5 21 3M20.5 8H22M4.5 4.5 3 3M3.5 8H2"/>'),
    window: I('<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M12 3v18M4 12h16"/><path d="m6.5 8.5 3-3M6.5 10.5l1.5-1.5"/>'),
    balcony: I('<path d="M8 12V4h8v8"/><path d="M3 12h18M3 20h18M5 12v8M9 12v8M13 12v8M17 12v8M21 12v8"/>'),
    carpet: I('<rect x="5" y="4" width="14" height="16" rx="1"/><path d="M8.5 8h7v8h-7z"/><path d="M7 2v2M10 2v2M14 2v2M17 2v2M7 20v2M10 20v2M14 20v2M17 20v2"/>'),
    check: I('<path d="M4.5 12.5l5 5L19.5 7"/>'),
    shield: I('<path d="M12 3 4.5 6v6c0 4.4 3.2 7.8 7.5 9 4.3-1.2 7.5-4.6 7.5-9V6Z"/><path d="m8.8 12 2.3 2.3 4.2-4.6"/>'),
    wallet: I('<rect x="3" y="6" width="18" height="14" rx="2.5"/><path d="M3 10h18M16 15h2"/><path d="M6 6l9-3 1.2 3"/>'),
    spray: I('<path d="M9 9h6l1 12H8z"/><path d="M10 9V5h4l3 2"/><path d="M10 5H7M11 14h2"/>'),
    cal: I('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
    phone: I('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'),
    wa: I('<path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.3Z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2.2-1-1 .9c-1.2-.5-2.3-1.6-2.8-2.8l.9-1-1-2.2Z"/>'),
    msg: I('<path d="M12 3C7 3 3 6.7 3 11.4c0 2.6 1.3 5 3.4 6.5V21l3-1.6c.8.2 1.7.3 2.6.3 5 0 9-3.7 9-8.3S17 3 12 3Z"/><path d="m7 13.5 3.3-3.4 2.4 2.2 3.3-3.4"/>'),
    mail: I('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>'),
    clock: I('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    pin: I('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>'),
    arrow: I('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    arrowUR: I('<path d="M7 17 17 7M9 7h8v8"/>'),
    left: I('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
    hand: I('<path d="M9 11V5a1.5 1.5 0 0 1 3 0v5M12 10V4a1.5 1.5 0 0 1 3 0v6M15 10V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7h-.6a6 6 0 0 1-4.8-2.4L3.4 15.7a1.6 1.6 0 0 1 2.5-2L9 16.5V11"/>'),
    ig: I('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".7" fill="currentColor"/>'),
    fb: I('<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8.5a.5.5 0 0 1 .5-.5Z"/>'),
    arrowsLR: I('<path d="M9 6 3 12l6 6M15 6l6 6-6 6"/>'),
    up: I('<path d="M12 19V5M6 11l6-6 6 6"/>')
  };
  ICON.office = I('<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M10 21v-3h4v3"/>');
  ICON.leaf = I('<path d="M4 20c0-9 6-15 16-16-1 10-7 16-16 16Z"/><path d="M4 20 14 10"/><path d="M3 21h18"/>');
  ICON.chat = I('<path d="M4 5h16v11H9l-5 4Z"/><path d="M8 10h8M8 13h5"/>');
  ICON.chev = I('<path d="m6 9 6 6 6-6"/>');
  ICON.plus = I('<path d="M12 5v14M5 12h14"/>');
  ICON.sun = I('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>');
  ICON.moon = I('<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"/>');
  let markN = 0;
  const MARK = () => { const id = 'kgm' + (++markN); return `<span class="logo__mark" aria-hidden="true"><svg viewBox="-4 -30 154 114" focusable="false"><defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-10" y="-40" width="180" height="140"><rect x="-10" y="-40" width="180" height="140" fill="#fff"/><path d="M86 40L146 -32V32H86Z" fill="#000"/></mask></defs><path class="lm-k" d="M0 0h20v80H0z M20 34.3L44 0h24L40 40l28 40H44L20 45.7z"/><g class="lm-g"><path fill-rule="evenodd" mask="url(#${id})" d="M76 0H84A40 40 0 0 1 84 80H76L48 40Z M86.4 19.5A20.5 20.5 0 0 1 86.4 60.5L72 40Z"/><path d="M88 32H124V40A40 40 0 0 1 122.97 49H88Z"/></g><path class="lm-spark" transform="translate(101 -28) scale(1.15)" d="${SPARK}"/><g class="lm-bub"><circle cx="136" cy="2" r="7.5"/><circle cx="143" cy="19" r="4.8"/><circle cx="131.5" cy="22" r="3.4"/></g></svg></span>`; };
  const LOGO = () => `${MARK()}<span class="logo__text"><span class="logo__word" data-i18n="logo.word"></span> <span class="logo__group" data-i18n="logo.group"></span></span>`;

  const sparkAt = (x, y, s, fill, cls = 'twinkle') => `<g transform="translate(${x} ${y}) scale(${s})"><path class="${cls}" fill="${fill}" d="${SPARK}"/></g>`;
  /* brand recolour for the before/after illustration */
  const RECOLOR = { '#EEEAE2': '#F3F8FB', '#DDD2BF': '#E8D5B7', '#CDBFA6': '#D6BF9C', '#E9E3D7': '#FFFFFF', '#CFDDE0': '#BFE0F7', '#EAD5AE': '#F6C453', '#BCCBCC': '#A8D5B5', '#93A9AC': '#6DBE84', '#0F1416': '#1F5A44', '#E7E0D3': '#FFFFFF', '#F7F4EE': '#FFFFFF', '#B9A27F': '#8B6B4E', '#CDBB98': '#F6C453', '#D8D2C5': '#CFE3F3', '#1E2A2E': '#123B2A', '#B39A72': '#8B6B4E', '#6F8C7E': '#2C8C58' };
  const recolor = s => s.replace(/#[0-9A-Fa-f]{6}\b/g, c => RECOLOR[c.toUpperCase()] || c);
  const SCENES = {
    room: dirty => recolor(SCENES.roomRaw(dirty)),
    roomRaw: dirty => {
      let specks = '';
      if (dirty) { let s = 7; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < 70; i++) specks += `<circle cx="${(r() * 800).toFixed(0)}" cy="${(r() * 500).toFixed(0)}" r="${(0.8 + r() * 2.4).toFixed(1)}" fill="#7d6c52" opacity="${(0.25 + r() * 0.4).toFixed(2)}"/>`; }
      return `<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width="800" height="500" fill="#EEEAE2"/>
      <rect y="372" width="800" height="128" fill="#DDD2BF"/><path d="M0 398h800M0 428h800M0 462h800M120 372l-30 128M330 372l-12 128M540 372l14 128M720 372l40 128" stroke="#CDBFA6" stroke-width="2"/>
      <rect y="362" width="800" height="12" fill="#E9E3D7"/>
      <rect x="90" y="70" width="230" height="250" rx="6" fill="#CFDDE0"/><circle cx="260" cy="130" r="22" fill="#EAD5AE"/>
      <path d="M90 262c50-30 110-34 160-14s50 10 70 0v72H90Z" fill="#BCCBCC"/><path d="M90 290c60-16 120-10 230-4v34H90Z" fill="#93A9AC"/>
      ${dirty ? '' : '<path d="M118 150l60-60M124 190l100-100M250 300l50-50" stroke="#fff" stroke-opacity=".8" stroke-width="7" stroke-linecap="round"/>'}
      <rect x="90" y="70" width="230" height="250" rx="6" fill="none" stroke="#0F1416" stroke-width="9"/><path d="M205 70v250M90 195h230" stroke="#0F1416" stroke-width="6"/>
      <rect x="78" y="318" width="254" height="12" rx="3" fill="#E7E0D3"/>
      <rect x="520" y="88" width="130" height="100" rx="4" fill="#F7F4EE" stroke="#B9A27F" stroke-width="6"/><path d="M534 176l34-40 26 26 18-16 26 30Z" fill="#93A9AC"/><circle cx="620" cy="116" r="9" fill="#CDBB98"/>
      <ellipse cx="575" cy="446" rx="210" ry="34" fill="#D8D2C5"/><ellipse cx="575" cy="446" rx="170" ry="24" fill="none" stroke="#F7F4EE" stroke-width="3" stroke-dasharray="6 8"/>
      <rect x="440" y="262" width="276" height="104" rx="8" fill="#0F1416"/><path d="M532 270v88M624 270v88" stroke="#1E2A2E" stroke-width="3"/>
      <circle cx="522" cy="314" r="4" fill="#CDBB98"/><circle cx="542" cy="314" r="4" fill="#CDBB98"/><circle cx="614" cy="314" r="4" fill="#CDBB98"/><circle cx="634" cy="314" r="4" fill="#CDBB98"/>
      <rect x="456" y="366" width="8" height="14" fill="#1E2A2E"/><rect x="692" y="366" width="8" height="14" fill="#1E2A2E"/>
      <path d="M480 262v-56" stroke="#B39A72" stroke-width="3"/><path d="M456 210h48l-11-34h-26Z" fill="#CDBB98"/>
      <path d="M650 262l-6-38h34l-6 38Z" fill="#F7F4EE"/><path d="M661 226c-6-24-20-34-34-36 4 16 14 30 34 36Z" fill="#6F8C7E"/><path d="M661 226c2-26 14-40 30-44-2 20-12 34-30 44Z" fill="#0F1416"/><path d="M661 226c0-28-4-44-10-54-6 18-2 36 10 54Z" fill="#93A9AC"/>
      ${dirty ? `
        <rect width="800" height="500" fill="#9C8B6E" opacity=".16"/>
        <path d="M104 86l202 220M306 86 104 306" stroke="#D8C08A" stroke-width="16" opacity=".9"/>
        <ellipse cx="160" cy="140" rx="48" ry="30" fill="#8C7B5E" opacity=".28"/><ellipse cx="262" cy="250" rx="40" ry="26" fill="#8C7B5E" opacity=".24"/><ellipse cx="236" cy="110" rx="26" ry="16" fill="#fff" opacity=".5"/>
        <path d="M120 428c10-10 32-8 38 2s-8 20-22 18-24-10-16-20Z" fill="#F4F1EA"/><circle cx="170" cy="440" r="5" fill="#F4F1EA"/><circle cx="104" cy="418" r="4" fill="#F4F1EA"/>
        <path d="M352 470c8-8 26-6 30 2s-6 14-18 13-18-8-12-15Z" fill="#B7B2A8"/>
        <path d="M206 480l-8-62h66l-8 62Z" fill="#8A8F93"/><ellipse cx="231" cy="418" rx="33" ry="7" fill="#C7C2B8"/><path d="M212 420c4 12 2 22 6 30M250 420c-2 10 0 18-4 26" stroke="#C7C2B8" stroke-width="4" fill="none"/>
        <rect x="300" y="404" width="88" height="68" fill="#C49A6C"/><path d="M300 404l14-16h88l-14 16Z" fill="#D7AE80"/><path d="M388 404l14-16v68l-14 16Z" fill="#B38B5E"/><path d="M330 404v20" stroke="#E8CFA6" stroke-width="5"/>
        <path d="M432 258c46-10 90 8 136-2s90 10 154-2v116H432Z" fill="#fff" opacity=".42"/><path d="M470 266c10 30 4 60 14 96M600 262c-6 34 4 64-4 100" stroke="#fff" stroke-opacity=".7" stroke-width="2" fill="none"/>
        <g fill="#7d6c52" opacity=".35"><ellipse cx="440" cy="480" rx="9" ry="5"/><ellipse cx="470" cy="462" rx="9" ry="5"/><ellipse cx="505" cy="476" rx="9" ry="5"/><ellipse cx="538" cy="458" rx="9" ry="5"/><ellipse cx="575" cy="472" rx="9" ry="5"/></g>
        <path d="M800 0l-80 0M800 0l-60 40M800 0l-26 70M800 0v80M760 0c-4 14-20 24-34 20M786 34c-14 2-26-6-30-18" stroke="#8c8c8c" stroke-width="1.4" fill="none" opacity=".6"/>
        <path d="M600 92l40-4" stroke="#8C7B5E" stroke-width="10" opacity=".25"/>
        ${specks}` : `
        ${sparkAt(150, 108, 1.1, '#fff')}${sparkAt(262, 232, .8, '#fff')}${sparkAt(500, 280, .7, '#F7F4EE')}${sparkAt(690, 300, .9, '#F7F4EE')}${sparkAt(420, 420, .9, '#fff')}${sparkAt(620, 130, .6, '#fff')}`}
    </svg>`;
    },
    cloud: () => `<svg viewBox="0 0 200 80" aria-hidden="true" focusable="false"><path fill="#fff" d="M30 70a24 24 0 0 1 4-47 30 30 0 0 1 56-8 26 26 0 0 1 44 6 22 22 0 0 1 36 18 22 22 0 0 1-6 31Z"/></svg>`
  };
  SCENES.before = () => window.KR_ART ? KR_ART.scene('living', true) : SCENES.room(true);
  SCENES.after = () => window.KR_ART ? KR_ART.scene('living', false) : SCENES.room(false);

  function mapSVG() {
    /* a painted map of Tbilisi and the places around it (north is up; rough real directions, not to scale) */
    const A = window.KR_ART;
    const font = `font-family="'DM Sans', 'Noto Sans Georgian', sans-serif"`;
    const serve = [['mtskheta', 330, 186, 0, 32], ['kojori', 262, 512, 0, 32], ['tabakhmela', 398, 540, 0, 32], ['jokhori', 196, 572, 0, 32]];
    const near = [['tskneti', 320, 430], ['natakhtari', 226, 96], ['saguramo', 450, 100], ['okrokana', 520, 586], ['shindisi', 640, 590]];
    const dist = [['dighomi', 378, 268], ['didube', 428, 304], ['nadzaladevi', 548, 254], ['gldani', 598, 206], ['saburtalo', 420, 364], ['chughureti', 606, 332],
      ['vera', 510, 378], ['vake', 432, 430], ['mtatsminda', 522, 476], ['isani', 676, 440], ['samgori', 742, 396], ['krtsanisi', 612, 530]];
    const river = 'M-10 206C110 192 250 160 330 186S432 254 482 300 562 372 588 412 626 474 684 522 862 604 1010 646';
    const tree = (x, y, s = 1, c = '#6E9F6E') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -26L-11 -4H11Z" fill="${c}"/><path d="M0 -36L-9 -16H9Z" fill="${c}"/><path d="M0 -4V4" fill="none" class="ln"/></g>`;
    const forest = (x, y, n, seed) => { let s = seed, o = ''; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < n; i++) o += tree(x + (r() - .5) * 90, y + (r() - .5) * 40, .7 + r() * .5, ['#6E9F6E', '#5F9468', '#86B184'][i % 3]); return o; };
    const hill = (x, y, s = 1, c = '#CFE0C4') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-60 0C-40 -30 -14 -44 4 -40S44 -18 60 0Z" fill="${c}"/><path d="M-30 -22q10-8 20-6" fill="none" class="ln"/></g>`;
    const peak = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-40 0L-6 -46 8 -30 18 -40 44 0Z" fill="#C9D8C2"/><path d="M-6 -46l-8 12 6-2 4 6 6-8Z" fill="#FBF8F1"/><path d="M-6 -46L8 -30M18 -40l6 9" fill="none" class="ln"/></g>`;
    const church = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-14" y="-18" width="28" height="18" fill="#EFE2C8"/><rect x="-6" y="-32" width="12" height="14" fill="#E6D5B5"/><path d="M-7 -32L0 -46 7 -32Z" fill="#9C6B4A"/><path d="M-16 -18L0 -26 16 -18Z" fill="#B5583F"/><rect x="-3" y="-11" width="6" height="11" rx="3" fill="#6B4A33"/></g>`;
    const walls = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-26 0V-12h6v-5h5v5h6v-8h6v8h6v-5h5v5h6V0Z" fill="#D8C3A0"/><path d="M-26 0V-12h6v-5h5v5h6v-8h6v8h6v-5h5v5h6V0" fill="none" class="ln"/></g>`;
    const tower = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-7 0L-2 -44H2L7 0Z" fill="#E36A52"/><path d="M-4 -22h8M-5 -10h10" stroke="#FBF8F1" stroke-width="3"/><circle cy="-46" r="2.5" fill="#E36A52"/></g>`;
    const dome = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-16" y="-14" width="32" height="14" fill="#F1E5CC"/><rect x="-8" y="-28" width="16" height="14" fill="#EADBBE"/><path d="M-8 -28q8-14 16 0Z" fill="#C9A35C"/><path d="M0 -42v8M-3 -38h6" stroke="#C9A35C" stroke-width="1.6"/></g>`;
    const bridge = (x, y) => `<g transform="translate(${x} ${y}) rotate(-38)"><path d="M-22 0q22 -14 44 0" fill="none" stroke="#6F9FD8" stroke-width="4" stroke-linecap="round"/><path d="M-22 2H22" stroke="#FBF8F1" stroke-width="3"/></g>`;
    const ruin = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-16 0V-14h5v-4h5v6h5v-10h5v8h5V0Z" fill="#CBB797"/><path d="M-16 0V-14h5v-4h5v6h5v-10h5v8h5V0" fill="none" class="ln"/></g>`;
    const body = `<rect x="6" y="6" width="988" height="628" rx="26" fill="#F6EFE0"/>
      <g class="soft">${hill(140, 120, 1.6, '#DCE8D2')}${hill(560, 110, 1.8, '#DCE8D2')}${hill(860, 150, 1.3, '#E2ECD8')}${hill(200, 470, 1.7, '#D5E5CB')}${hill(420, 640, 2, '#D5E5CB')}${hill(860, 560, 1.4, '#E2ECD8')}</g>
      ${peak(120, 80, 1)}${peak(150, 330, .7)}${peak(80, 330, .8)}${peak(920, 330, .7)}
      ${forest(220, 430, 7, 3)}${forest(340, 600, 7, 5)}${forest(110, 520, 6, 7)}${forest(520, 80, 6, 9)}${forest(760, 600, 6, 11)}${forest(900, 470, 5, 13)}
      <path d="M380 240C420 190 540 168 622 190S762 262 776 352 722 470 660 532 520 562 452 500 362 430 356 352 352 282 380 240Z" fill="#DDEFD8"/>
      <ellipse cx="822" cy="252" rx="36" ry="64" transform="rotate(14 822 252)" fill="#9CCBEA"/><ellipse cx="360" cy="330" rx="20" ry="13" fill="#9CCBEA"/>
      ${church(292, 196, 1.1)}${church(384, 150, .9)}${dome(646, 398)}${walls(568, 452)}${tower(500, 430)}${ruin(232, 500)}
      <g transform="translate(950 78)"><circle r="28" fill="#FBF8F1"/><path d="M0 -24L7 0 0 24 -7 0Z" fill="#E36A52"/><path d="M0 0L7 0 0 24 -7 0Z" fill="#B9CDE8"/></g>`;
    const water = `<g clip-path="url(#kw-mapclip)"><path d="M318 -10C300 60 336 120 332 182" fill="none" stroke="#9CCBEA" stroke-width="10" stroke-linecap="round"/><path d="${river}" fill="none" stroke="#9CCBEA" stroke-width="16" stroke-linecap="round"/><path class="map-flow" d="${river}" fill="none" stroke="#D7ECF8" stroke-width="4" stroke-linecap="round" stroke-dasharray="16 30"/></g>${bridge(590, 414)}`;
    const pin = (x, y, big) => big
      ? `<g transform="translate(${x} ${y})"><path d="M0 0C-12 -14 -16 -22 -16 -30a16 16 0 0 1 32 0C16 -22 12 -14 0 0Z" fill="#197A55"/><circle cy="-30" r="6.5" fill="#fff"/><circle class="pulse" r="14" fill="#197A55" opacity=".18"/></g>`
      : `<g transform="translate(${x} ${y})"><circle r="8" fill="#6F9FD8"/><circle r="3.2" fill="#fff"/></g>`;
    const tx = (x, y, s, size, weight, fill, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" ${font} font-size="${size}" font-weight="${weight}" fill="${fill}" paint-order="stroke" stroke="#F6EFE0" stroke-width="5" stroke-linejoin="round"${extra}>${esc(s)}</text>`;
    const top = `${serve.map(p => `<path d="M560 370L${p[1]} ${p[2]}" stroke="#E36A52" stroke-opacity=".55" stroke-width="2" stroke-dasharray="3 8" stroke-linecap="round" fill="none"/>`).join('')}
      <path d="M380 240C420 190 540 168 622 190S762 262 776 352 722 470 660 532 520 562 452 500 362 430 356 352 352 282 380 240Z" fill="none" stroke="#197A55" stroke-width="2.4" stroke-dasharray="9 7"/>
      ${dist.map(d => `<circle cx="${d[1]}" cy="${d[2] - 16}" r="4" fill="#197A55"/>` + tx(d[1], d[2], t('place.' + d[0]), 14, 600, '#174A36')).join('')}
      ${tx(690, 300, t('place.tbilisi'), 30, 700, '#197A55', ' letter-spacing=".02em"')}
      ${serve.map(p => pin(p[1], p[2], true) + tx(p[1] + p[3], p[2] + p[4], t('place.' + p[0]), 18, 700, '#0B1F33')).join('')}
      ${near.map(p => pin(p[1], p[2], false) + tx(p[1], p[2] + 26, t('place.' + p[0]), 14, 600, '#3F6E9E')).join('')}
      ${tx(822, 340, t('place.tbsea'), 13, 600, '#3F6E9E', ' font-style="italic"')}${tx(318, 312, t('place.lisi'), 12, 600, '#3F6E9E', ' font-style="italic"')}
      ${tx(150, 228, t('map.mtkvari'), 13, 600, '#3F6E9E', ' font-style="italic"')}${tx(346, 70, t('map.aragvi'), 12, 600, '#3F6E9E', ' font-style="italic" transform="rotate(-78 346 70)"')}
      <g transform="translate(600 52)" ${font}><rect x="-14" y="-30" width="320" height="52" rx="14" fill="#FBF8F1" opacity=".92"/>
        <g transform="translate(6 6) scale(.6)"><path d="M0 0C-12 -14 -16 -22 -16 -30a16 16 0 0 1 32 0C16 -22 12 -14 0 0Z" fill="#197A55"/></g><text x="22" y="2" font-size="13" font-weight="600" fill="#0B1F33">${esc(t('map.serve'))}</text>
        <circle cx="152" cy="-4" r="6" fill="#6F9FD8"/><text x="164" y="2" font-size="13" font-weight="600" fill="#3F6E9E">${esc(t('map.near'))}</text></g>`;
    const art = A ? A.paint('', body, water + top, { wob: 'kw-wob-s', line: 'kw-line-s', dx: 1.4, dy: 1.1 }) : body + water + top;
    const label = KR.areas.map(a => t('place.' + a)).concat(near.map(n => t('place.' + n[0]))).join(', ');
    return `<svg viewBox="0 0 1000 640" role="img" aria-label="${esc(label)}" class="kw"><defs><clipPath id="kw-mapclip"><rect x="6" y="6" width="988" height="628" rx="26"/></clipPath></defs>
      ${art}${A ? '<rect width="1000" height="640" fill="url(#kw-paper)" clip-path="url(#kw-mapclip)" pointer-events="none"/>' : ''}
    </svg>`;
  }  /* ---------- small helpers ---------- */
  let toastEl, toastT;
  addEventListener('offline', () => toast(t('err.offline'), 'warn'));
  addEventListener('online', () => toast(t('err.online'), 'ok'));
  function toast(msg, kind) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.dataset.kind = kind || '';
    requestAnimationFrame(() => toastEl.classList.add('is-on'));
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('is-on'), 3200);
  }
  const waHref = text => KR.contact.whatsapp ? 'https://wa.me/' + KR.contact.whatsapp + '?text=' + encodeURIComponent(text || t('wa.hello')) : '#';
  function contactLinks(scope = document) {
    const c = KR.contact;
    const set = (a, href, ext) => {
      if (href) { a.href = href; delete a.dataset.soon; if (ext) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } }
      else { a.href = '#'; a.dataset.soon = ''; a.removeAttribute('target'); }
    };
    $$('[data-tel]', scope).forEach(a => set(a, c.phoneLink ? 'tel:' + c.phoneLink : ''));
    $$('[data-wa]', scope).forEach(a => set(a, c.whatsapp ? waHref(a.dataset.waText) : '', true));
    $$('[data-msg]', scope).forEach(a => set(a, c.messenger ? 'https://m.me/' + c.messenger : '', true));
    $$('[data-fb]', scope).forEach(a => set(a, c.facebook, true));
    $$('[data-ig]', scope).forEach(a => set(a, c.instagram, true));
    $$('[data-igdm]', scope).forEach(a => set(a, c.instagramDm, true));
    $$('[data-phone-text]', scope).forEach(el => { el.textContent = c.phoneDisplay; });
    $$('[data-mail]', scope).forEach(a => { const row = a.closest('li') || a; row.hidden = !c.email; if (c.email) { a.href = 'mailto:' + c.email; const st = a.querySelector('strong'); (st || a).textContent = c.email; } });
  }
  /* Facebook Pixel + Google Tag Manager events (both only run after cookie consent; dataLayer just queues otherwise) */
  function track(ev, p) {
    if (window.fbq) window.fbq('track', ev);
    const name = ev === 'Lead' || ev === 'Contact' ? 'generate_lead' : ev;
    if (window.dataLayer) window.dataLayer.push(Object.assign({ event: name, language: lang }, p || {}));
  }
  /* which way people reach us: call, WhatsApp, Messenger, Instagram, email */
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    const h = a.getAttribute('href') || '';
    const m = /^tel:/.test(h) ? 'call' : /wa\.me|whatsapp/.test(h) ? 'whatsapp' : /m\.me|messenger/.test(h) ? 'messenger' : /ig\.me|instagram\.com/.test(h) ? 'instagram' : /^mailto:/.test(h) ? 'email' : /facebook\.com/.test(h) ? 'facebook' : '';
    if (m && window.dataLayer) window.dataLayer.push({ event: 'contact_click', method: m, language: lang });
  }, true);
  const phoneDigits = v => { let d = String(v).replace(/\D/g, ''); if (d.length > 9 && d.startsWith('995')) d = d.slice(3); return d; };
  const validPhone = v => { const d = phoneDigits(v); return /^5\d{8}$/.test(d) && (KR.mobilePrefixes || []).indexOf(d.slice(0, 3)) >= 0 && !/^5(\d)\1{7}$/.test(d) && ['512345678', '598765432', '500000000', '599999999', '511111111'].indexOf(d) < 0 && !/^5\d(\d)\1{6}$/.test(d); };
  function maskPhone(inp) {
    inp.addEventListener('input', () => {
      const d = phoneDigits(inp.value).slice(0, 9);
      inp.value = [d.slice(0, 3), d.slice(3, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(' ');
    });
  }
  function setErr(input, key, vars) {
    const f = input.closest('.field, fieldset');
    const box = f && $('.field__err', f);
    if (!box) return;
    if (key) {
      box.dataset.errKey = key; box.dataset.errVars = JSON.stringify(vars || {});
      box.textContent = t(key, vars); input.setAttribute('aria-invalid', 'true');
    } else { delete box.dataset.errKey; box.textContent = ''; input.removeAttribute('aria-invalid'); }
  }
  async function submit(data) {
    const payload = Object.assign({ createdAt: new Date().toISOString(), lang: lang, page: PAGE }, data);
    if (!KR.formEndpoint || TEST) { if (!TEST) await new Promise(r => setTimeout(r, 700)); return { demo: true }; }
    /* honeypot: real people never see or fill the hidden "website" field; bots do. Pretend success, send nothing. */
    if (data.hp) return { demo: true };
    delete payload.hp;
    /* plain-text POST = no CORS preflight; the Apps Script answers {ok:true} only after the row is saved.
       Anything else (offline, timeout, server error) throws, so the visitor sees the retry / WhatsApp card. */
    const ctl = window.AbortController ? new AbortController() : null;
    const timer = setTimeout(() => ctl && ctl.abort(), 20000);
    try {
      const res = await fetch(KR.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload), signal: ctl ? ctl.signal : undefined, redirect: 'follow' });
      const j = await res.json().catch(() => null);
      if (!res.ok || !j || !j.ok) throw new Error('lead not saved');
      return { demo: false };
    } finally { clearTimeout(timer); }
  }
  function bdLabel(line, s) {
    switch (line.k) {
      case 'base': return `${t('svc.' + s.service + '.name')} · ${line.qty} ${t('u.' + line.unit)}`;
      case 'windows': return t('bd.windows', { n: line.n });
      case 'balcony': return t('bd.balcony', { n: line.n });
      case 'carpet': return t('bd.carpet', { n: line.n });
      case 'lawn': return t('bd.lawn', { n: line.n });
      case 'heavy': return t('bd.heavy');
      case 'off': return t('bd.off');
      case 'night': return t('bd.night', { p: Math.round(KR.nightHours * 100) });
      case 'repeat': return t('bd.repeat', { p: Math.round((KR.repeat[s.repeat] || 0) * 100) });
      default: return t('calc.ex.' + line.k);
    }
  }
  function bdHTML(est, s) {
    return est.lines.map(l => `<li><span>${esc(bdLabel(l, s))}${l.k === 'base' && est.minApplied ? ' (' + esc(t('bd.min')) + ')' : ''}</span><span>${l.k === 'base' ? '' : l.amount < 0 ? '−' : '+'}${fmt(Math.abs(l.amount))} ₾</span></li>`).join('');
  }
  function countTo(el, to) {
    const from = +el.dataset.v || 0; el.dataset.v = to;
    if (REDUCE || !ready.done || from === to) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), d = 550;
    cancelAnimationFrame(el._raf);
    const step = now => { const p = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(from + (to - from) * e); if (p < 1) el._raf = requestAnimationFrame(step); };
    el._raf = requestAnimationFrame(step);
  }
  const FLAGS = ['fridge', 'oven', 'cabinets', 'heavy', 'off', 'night'];
  function stateToQuery(s) {
    const p = new URLSearchParams({ service: s.service, qty: s.qty });
    if (s.windows) p.set('w', s.windows); if (s.balconies) p.set('b', s.balconies); if (s.carpet) p.set('c', s.carpet); if (s.lawn) p.set('l', s.lawn);
    if (s.property) p.set('pr', s.property);
    FLAGS.forEach(k => { if (s[k]) p.set(k, '1'); });
    if (s.rooms) p.set('r', s.rooms); if (s.baths) p.set('ba', s.baths);
    if (s.repeat && s.repeat !== 'once') p.set('rp', s.repeat);
    return p.toString();
  }
  function stateFromQuery(qs) {
    const p = new URLSearchParams(qs || location.search), s = {};
    if (KR.services[p.get('service')]) s.service = p.get('service');
    const n = k => { const v = parseInt(p.get(k), 10); return isNaN(v) ? 0 : Math.max(0, v); };
    if (p.get('qty')) s.qty = n('qty');
    s.windows = n('w'); s.balconies = n('b'); s.carpet = n('c'); s.lawn = Math.min(3000, n('l'));
    if ((KR.placeKinds || []).indexOf(p.get('pr')) >= 0) s.property = p.get('pr');
    if (n('r')) s.rooms = Math.min(30, n('r')); if (n('ba')) s.baths = Math.min(10, n('ba'));
    FLAGS.forEach(k => { s[k] = p.get(k) === '1'; });
    if (KR.repeat && KR.repeat[p.get('rp')] !== undefined) s.repeat = p.get('rp');
    return s;
  }
  const stepperHTML = (id, key, labelKey, val) => `<div class="stepper"><span class="stepper__label" id="${id}-${key}-l" data-i18n="${labelKey}"></span>
    <div class="stepper__ctl" role="group" aria-labelledby="${id}-${key}-l"><button type="button" data-step="${key}" data-d="-1" data-i18n-attr="aria-label:a11y.minus">−</button><output data-out="${key}" aria-live="polite">${val || 0}</output><button type="button" data-step="${key}" data-d="1" data-i18n-attr="aria-label:a11y.plus">+</button></div></div>`;
  const STEP_LIMITS = { windows: [0, 40, 1], balconies: [0, 6, 1], carpet: [0, 100, 2], lawn: [0, 3000, 20], rooms: [1, 30, 1], baths: [1, 10, 1] };

  /* ---------- layout ---------- */
  const NAV = [['index.html', 'nav.home', 'home'], ['services.html', 'nav.services', 'services'], ['pricing.html', 'nav.pricing', 'pricing'], ['about.html', 'nav.about', 'about'], ['contact.html', 'nav.contact', 'contact']];
  /* theme: system → light → dark (saved in localStorage 'kr-theme') */
  const TH_ICON = {
    system: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor"/></svg>',
    light: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>',
    dark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>'
  };
  const themeGet = () => { try { return sessionStorage.getItem('kr-theme2'); } catch (e) { return null; } };
  const themeSet = v => { try { sessionStorage.setItem('kr-theme2', v); } catch (e) { /* private mode */ } };
  const themePref = () => themeGet() === 'dark' ? 'dark' : 'light';
  const sysDark = () => !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  function applyTheme(animate, from) {
    if (animate && !REDUCE && from && document.startViewTransition && !applyTheme.vt) {
      const r = from.getBoundingClientRect();
      root.style.setProperty('--vx', Math.round(r.left + r.width / 2) + 'px'); root.style.setProperty('--vy', Math.round(r.top + r.height / 2) + 'px');
      root.classList.add('vt-theme'); applyTheme.vt = true;
      let vt; try { vt = document.startViewTransition(() => applyTheme(false)); } catch (e) { vt = null; }
      const done = () => { root.classList.remove('vt-theme'); applyTheme.vt = false; };
      if (vt && vt.finished) vt.finished.then(done, done); else { done(); applyTheme(true); }
      return;
    }
    const dark = themePref() === 'dark' || (themePref() === 'system' && sysDark());
    if (animate && !REDUCE) { root.classList.add('is-theme-swap'); clearTimeout(applyTheme.t); applyTheme.t = setTimeout(() => root.classList.remove('is-theme-swap'), 800); }
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    const tc = $('meta[name="theme-color"]'); if (tc) tc.content = dark ? '#0F1A16' : '#197A55';
    $$('.theme-btn').forEach(b => { const p = themePref(); b.setAttribute('aria-checked', String(dark)); b.dataset.mode = p; b.title = t('theme.label') + ': ' + t('theme.' + p); const sr = $('.sr', b); if (sr) sr.textContent = t('theme.dark'); });
    document.dispatchEvent(new CustomEvent('kr:theme', { detail: dark ? 'dark' : 'light' }));
  }
  if (window.matchMedia) { const mq = matchMedia('(prefers-color-scheme: dark)'); const f = () => { if (themePref() === 'system') applyTheme(true); }; mq.addEventListener ? mq.addEventListener('change', f) : mq.addListener && mq.addListener(f); }
  const themeBtn = () => `<button type="button" class="theme-btn" role="switch" aria-checked="false"><span class="tsw__track" aria-hidden="true"><span class="tsw__ic tsw__sun">${TH_ICON.light}</span><span class="tsw__ic tsw__moon">${TH_ICON.dark}</span><i class="tsw__star"></i><i class="tsw__star"></i><span class="tsw__knob"></span></span><span class="sr"></span></button>`;
  const langSwitch = () => `<div class="langs" role="group" data-i18n-attr="aria-label:nav.lang">${LANGS.map(l => `<button type="button" data-lang="${l}" lang="${l}" aria-label="${LANG_NAME[l]}" aria-pressed="${l === lang}">${LANG_SHORT[l]}</button>`).join('')}</div>`;
  /* page-change curtain: painted wavy edges, a flock of birds flying across, drifting clouds and sparkles round the logo */
  function curtainArt() {
    const wave = 'M0 40V22C60 6 120 34 200 22S330 2 420 18 560 38 660 20 820 4 900 22 1040 36 1120 20 1240 6 1300 16 1380 30 1440 22V40Z';
    const bird = (x, y, s, d) => `<g class="cbird" style="--d:${d}s" transform="translate(${x} ${y}) scale(${s})"><path class="cbird__w" d="M-18 0Q-9-10 0 0Q9-10 18 0" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    const cloud = (x, y, s, o) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><ellipse rx="90" ry="26" fill="#fff"/><ellipse cx="-44" cy="6" rx="54" ry="20" fill="#fff"/><ellipse cx="40" cy="-12" rx="50" ry="24" fill="#fff"/></g>`;
    const sp = (x, y, s, d, col) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="csp" style="animation-delay:${d}s" fill="${col}" d="${SPARK}"/></g>`;
    /* v14 storybook sky: day = sun, clouds, birds over painted hills; night (dark mode) = moon, twinkling stars, a shooting star, a lit cottage window */
    const rays = Array.from({ length: 12 }, (_, i) => `<path d="M0 -62 L6 -82 L-6 -82Z" transform="rotate(${i * 30})"/>`).join('');
    const stars = [[90, 70, 1], [210, 40, .7], [330, 110, .9], [470, 50, .6], [560, 140, 1], [700, 60, .8], [880, 40, .7], [930, 160, .9], [60, 220, .7], [300, 230, .6], [760, 220, .8], [620, 300, .6], [150, 330, .8], [900, 300, .7]]
      .map((s, i) => `<g transform="translate(${s[0]} ${s[1]}) scale(${s[2] * .5})"><path class="cstar" style="animation-delay:${(i % 5) * .3}s" d="${SPARK}" transform="translate(-12 -12)"/></g>`).join('');
    const land = `<svg class="cur-land" viewBox="0 0 1440 220" preserveAspectRatio="xMinYMax slice" aria-hidden="true">
        <path class="cl-hill2" d="M0 120C180 60 340 70 520 110S860 150 1040 96 1320 60 1440 90V220H0Z"/>
        <path class="cl-hill1" d="M0 170C220 120 420 132 640 160S1020 196 1220 150 1380 136 1440 146V220H0Z"/>
        <g transform="translate(1050 92)"><rect class="cl-trunk" x="-5" y="20" width="10" height="44" rx="3"/><ellipse class="cl-tree" cx="0" cy="10" rx="30" ry="34"/><ellipse class="cl-tree2" cx="-10" cy="0" rx="14" ry="12"/></g>
        <g transform="translate(200 96)"><path class="cl-roof" d="M-46 10L0 -30 46 10Z"/><rect class="cl-wall" x="-38" y="8" width="76" height="56" rx="2"/><rect class="cl-door" x="-10" y="30" width="20" height="34" rx="9"/><rect class="cl-win" x="16" y="20" width="16" height="16" rx="2"/><rect class="cl-win" x="-32" y="20" width="16" height="16" rx="2"/><rect class="cl-chim" x="20" y="-24" width="10" height="20"/>
          <g class="cl-smoke"><circle cx="25" cy="-30" r="5"/><circle cx="25" cy="-30" r="5"/></g></g>
        <g class="cl-flowers">${[[150, 180], [190, 186], [560, 168], [600, 176], [900, 186], [1290, 168], [1330, 176]].map((f, i) => `<circle cx="${f[0]}" cy="${f[1]}" r="5" fill="${['#F2C46D', '#E98A9A', '#fff'][i % 3]}"/>`).join('')}</g>
      </svg>`;
    return `<svg class="cur-edge cur-edge--t" viewBox="0 0 1440 40" preserveAspectRatio="none"><path d="${wave}"/></svg><svg class="cur-edge cur-edge--b" viewBox="0 0 1440 40" preserveAspectRatio="none"><path d="${wave}"/></svg>
      <svg class="cur-sky" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice"><g class="cur-stars">${stars}</g>
        <path class="cur-shoot" d="M640 70 L760 40" stroke-linecap="round"/>
        <g class="cur-clouds">${cloud(170, 150, 1, .07)}${cloud(820, 440, 1.3, .06)}${cloud(640, 90, .7, .05)}</g>
        <g class="cur-flock">${bird(0, 0, 1, 0)}${bird(-46, 22, .8, .12)}${bird(-30, -26, .7, .24)}${bird(-86, 6, .6, .08)}</g></svg>${land}
      <svg class="cur-orb cur-sun" viewBox="-90 -90 180 180" aria-hidden="true"><g class="cur-rays">${rays}</g><circle r="44"/><circle class="cur-sun-in" r="30"/></svg>
      <svg class="cur-orb cur-moon" viewBox="-90 -90 180 180" aria-hidden="true"><circle class="cur-moon-glow" r="64"/><circle class="cur-moon-glow" r="52"/><path d="M14 -40A42 42 0 1 0 14 40 34 34 0 1 1 14 -40Z"/></svg>
      <div class="cur-mid"><div class="cur-logo">${MARK()}<svg class="cur-sp" viewBox="0 0 200 200">${sp(20, 40, .9, 0, '#F2C46D')}${sp(166, 30, .7, .3, '#fff')}${sp(170, 150, .8, .6, '#7CD39A')}${sp(14, 150, .6, .45, '#fff')}</svg></div><span class="cur-dots"><i></i><i></i><i></i></span>
        <p class="cur-wait"><svg class="cur-broom" viewBox="0 0 40 40" aria-hidden="true"><path d="M27 4 18 22" stroke="#C99A5B" stroke-width="3" stroke-linecap="round"/><path d="M14 20l9 5-4 11c-4 1-10-2-12-6z" fill="#F2C46D" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/><path d="M11 29l6 3M13 25l7 4" stroke="#B9822F" stroke-width="1.2" stroke-linecap="round"/></svg><span data-i18n="load.slow"></span></p></div>`;
  }
  function buildLayout() {
    const body = document.body;
    const cur = k => k === PAGE ? ' aria-current="page"' : '';
    body.insertAdjacentHTML('afterbegin', `<a class="skip" href="#main" data-i18n="nav.skip"></a>
      <header class="hdr" id="hdr"><div class="hdr__in wrap">
        <a class="logo" href="index.html">${LOGO()}</a>
        <nav class="hdr__nav" data-i18n-attr="aria-label:nav.main">${NAV.slice(1).map(n => `<a href="${n[0]}"${cur(n[2])} data-i18n="${n[1]}"></a>`).join('')}</nav>
        <div class="hdr__right">${themeBtn()}${langSwitch()}
          <div class="ct"><button class="ct__btn" type="button" aria-expanded="false" aria-controls="ct-pop">${ICON.chat}<span data-i18n="nav.contactUs"></span><span class="chev">${ICON.chev}</span></button>
            <div class="ct__pop" id="ct-pop"><p data-i18n="ct.title"></p>
              <a data-tel class="ct--tel"><i>${ICON.phone}</i><span><span data-i18n="ct.call"></span><br><span class="small muted" data-phone-text></span></span><small data-i18n="ct.soon"></small></a>
              <a data-wa class="ct--wa"><i>${ICON.wa}</i><span data-i18n="ct.wa"></span><small data-i18n="ct.soon"></small></a>
              <a data-msg class="ct--msg"><i>${ICON.msg}</i><span data-i18n="ct.msg"></span><small data-i18n="ct.soon"></small></a>
              <a data-igdm class="ct--ig"><i>${ICON.ig}</i><span data-i18n="ct.ig"></span><small data-i18n="ct.soon"></small></a></div></div>
          <a class="btn btn--sm" href="booking.html" data-i18n="nav.book"></a>
          <button class="burger" type="button" aria-expanded="false" aria-controls="menu"><span></span><span></span><span class="sr" data-i18n="nav.menu"></span></button></div>
      </div></header>
      <div class="menu" id="menu" aria-hidden="true">
        <nav class="menu__links" data-i18n-attr="aria-label:nav.main">${NAV.concat([['booking.html', 'nav.book', 'booking']]).map((n, i) => `<a href="${n[0]}" style="--i:${i}"${cur(n[2])} data-i18n="${n[1]}"></a>`).join('')}</nav>
        <div class="menu__foot"><div class="menu__prefs">${langSwitch()}${themeBtn()}</div><p class="small muted" data-i18n="ct.title"></p><a class="btn btn--ghost" data-tel><span data-icon="phone"></span><span data-i18n="ct.call"></span></a><a class="btn" data-wa><span data-icon="wa"></span>WhatsApp</a><a class="btn btn--ghost" data-msg><span data-icon="msg"></span>Messenger</a><a class="btn btn--ghost" data-igdm><span data-icon="ig"></span>Instagram</a></div>
      </div>`);
    const main = $('#main');
    const svcLinks = Object.keys(KR.services).map(k => `<li><a href="services.html#${k}" data-i18n="svc.${k}.name"></a></li>`).join('');
    main.insertAdjacentHTML('afterend', `<footer class="ftr"><div class="wrap">
      <div class="ftr__grid">
        <div><a class="logo" href="index.html">${LOGO()}</a><p class="ftr__tag" data-i18n="footer.tagline"></p>
          <div class="ftr__social"><a data-fb aria-label="Facebook">${ICON.fb}</a><a data-ig aria-label="Instagram">${ICON.ig}</a><a data-wa aria-label="WhatsApp">${ICON.wa}</a><a data-msg aria-label="Messenger">${ICON.msg}</a></div></div>
        <div><h2 data-i18n="footer.services"></h2><ul>${svcLinks}</ul></div>
        <div><h2 data-i18n="footer.company"></h2><ul>${NAV.slice(1).map(n => `<li><a href="${n[0]}" data-i18n="${n[1]}"></a></li>`).join('')}<li><a href="booking.html" data-i18n="nav.book"></a></li><li><a href="legal.html" data-i18n="footer.legal"></a></li></ul></div>
        <div><h2 data-i18n="footer.contact"></h2><ul><li><a data-tel data-phone-text></a></li><li><a data-wa>WhatsApp</a></li><li><a data-msg>Messenger</a></li><li><a data-igdm>Instagram</a></li><li><a data-mail></a></li><li data-i18n="footer.hours"></li></ul></div>
      </div>
      <div class="ftr__giant" aria-hidden="true" data-i18n="logo.word"></div>
      <div class="ftr__bottom"><span data-i18n="footer.rights"></span><a href="#top" data-top><span data-i18n="footer.top"></span> ↑</a></div>
    </div></footer>
    <nav class="mbar" aria-label="Quick contact"><a data-tel><span data-icon="phone"></span><span data-i18n="nav.call"></span></a><a data-wa><span data-icon="wa"></span>WhatsApp</a><a href="booking.html"><span data-icon="cal"></span><span data-i18n="nav.bookShort"></span></a></nav>
    <div id="curtain" aria-hidden="true">${curtainArt()}</div>`);
    /* contact dropdown */
    const ct = $('.ct'), ctb = $('.ct__btn');
    const ctSet = open => { ct.classList.toggle('is-open', open); ctb.setAttribute('aria-expanded', String(open)); };
    ctb.addEventListener('click', e => { e.stopPropagation(); ctSet(!ct.classList.contains('is-open')); });
    document.addEventListener('click', e => { if (!e.target.closest('.ct')) ctSet(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && ct.classList.contains('is-open')) { ctSet(false); ctb.focus(); } });
  }

  /* ---------- page components ---------- */
  const scrollFns = [];
  const onScrollDo = fn => scrollFns.push(fn);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- hero: a painted building you fill with rooms + the quote card ----------
     Three buildings in the same painted style: a brick house, a Tbilisi apartment block and an office.
     Every room can be switched on/off. m2 = what the room adds to the estimated area.
     kind: bed / room (count as "rooms" for the booking), bath, other, balcony, lawn (the front lawn = lawn mowing) */
  const BLD = {
    flat: { svc: 'apartment', beds: ['bed1', 'kids'], baths: ['bath1', 'bath2'], rooms: {
      bed1:    { x: 88,  y: 172, w: 145, h: 158, type: 'bed',     name: 'room.bed',     m2: 14, kind: 'bed', on: true },
      bath1:   { x: 249, y: 172, w: 145, h: 158, type: 'shower',  name: 'room.shower',  m2: 5,  kind: 'bath', on: true },
      kids:    { x: 410, y: 172, w: 145, h: 158, type: 'kids',    name: 'room.kids',    m2: 11, kind: 'bed' },
      balcony: { x: 571, y: 172, w: 145, h: 158, type: 'balcony', name: 'room.balcony', m2: 0,  kind: 'balcony' },
      kitchen: { x: 88,  y: 348, w: 145, h: 158, type: 'kitchen', name: 'room.kitchen', m2: 10, kind: 'other', on: true },
      hall:    { x: 249, y: 348, w: 145, h: 158, type: 'hall',    name: 'room.hall',    m2: 7,  kind: 'other', on: true, flat: true },
      living:  { x: 410, y: 348, w: 145, h: 158, type: 'living',  name: 'room.living',  m2: 20, kind: 'room', on: true },
      bath2:   { x: 571, y: 348, w: 145, h: 158, type: 'bath',    name: 'room.bath',    m2: 4,  kind: 'bath' }
    } },
    house: { svc: 'apartment', beds: ['bed1', 'bed3', 'kids'], baths: ['bath1', 'bath2'], rooms: {
      office:  { x: 230, y: 106, w: 340, h: 72,  type: 'office',  name: 'room.office',  m2: 9,  kind: 'room' },
      bed1:    { x: 92,  y: 205, w: 210, h: 137, type: 'bed',     name: 'room.bed',     m2: 14, kind: 'bed', on: true },
      bath2:   { x: 318, y: 205, w: 170, h: 137, type: 'bath',    name: 'room.bath',    m2: 5,  kind: 'bath' },
      kids:    { x: 504, y: 205, w: 208, h: 137, type: 'kids',    name: 'room.kids',    m2: 12, kind: 'bed' },
      bed3:    { x: 92,  y: 360, w: 210, h: 137, type: 'bed2',    name: 'room.guest',   m2: 12, kind: 'bed' },
      bath1:   { x: 318, y: 360, w: 170, h: 137, type: 'shower',  name: 'room.shower',  m2: 5,  kind: 'bath', on: true },
      balcony: { x: 504, y: 360, w: 208, h: 137, type: 'balcony', name: 'room.balcony', m2: 0,  kind: 'balcony' },
      kitchen: { x: 92,  y: 515, w: 210, h: 157, type: 'kitchen', name: 'room.kitchen', m2: 12, kind: 'other', on: true },
      hall:    { x: 318, y: 515, w: 170, h: 157, type: 'hall',    name: 'room.hall',    m2: 8,  kind: 'other', on: true },
      living:  { x: 504, y: 515, w: 208, h: 157, type: 'living',  name: 'room.living',  m2: 20, kind: 'room', on: true },
      garden:  { x: 150, y: 703, w: 500, h: 52,  type: 'lawn',    name: 'room.garden',  m2: 0,  kind: 'lawn', lawn: 120 }
    } },
    office: { svc: 'commercial', beds: ['open', 'meeting', 'mgr', 'shop'], baths: ['wc'], rooms: {
      mgr:       { x: 92,  y: 168, w: 210, h: 140, type: 'mgr',       name: 'room.mgr',         m2: 18, kind: 'room' },
      wc:        { x: 318, y: 168, w: 170, h: 140, type: 'wc',        name: 'room.wc',          m2: 6,  kind: 'bath', on: true },
      meeting:   { x: 504, y: 168, w: 208, h: 140, type: 'meeting',   name: 'room.meeting',     m2: 24, kind: 'room', on: true },
      open:      { x: 92,  y: 326, w: 210, h: 140, type: 'open',      name: 'room.open',        m2: 60, kind: 'room', on: true },
      kitchen:   { x: 318, y: 326, w: 170, h: 140, type: 'kitchen',   name: 'room.kitchenette', m2: 12, kind: 'other', on: true },
      storage:   { x: 504, y: 326, w: 208, h: 140, type: 'storage',   name: 'room.storage',     m2: 20, kind: 'other' },
      reception: { x: 92,  y: 484, w: 210, h: 176, type: 'reception', name: 'room.reception',   m2: 25, kind: 'other', on: true },
      stairs:    { x: 318, y: 484, w: 170, h: 176, type: 'stairs',    name: 'room.stairs',      m2: 14, kind: 'other' },
      shop:      { x: 504, y: 484, w: 208, h: 176, type: 'shop',      name: 'room.shop',        m2: 45, kind: 'room' },
      garden:    { x: 150, y: 703, w: 500, h: 52,  type: 'lawn',      name: 'room.garden',      m2: 0,  kind: 'lawn', lawn: 200 }
    } }
  };
  const BLD_KEYS = ['flat', 'house', 'office'];
  function furn(R, key, rich) {
    const { x, y, w, h } = R;
    const X = f => +(x + f * w).toFixed(1), Y = f => +(y + f * h).toFixed(1), W = f => +(f * w).toFixed(1), H = f => +(f * h).toFixed(1);
    const r = (fx, fy, fw, fh, fill, rx = 1.5, extra = '') => `<rect x="${X(fx)}" y="${Y(fy)}" width="${W(fw)}" height="${H(fh)}" rx="${rx}" fill="${fill}"${extra}/>`;
    const l = (a, b, c2, d, extra = '') => `<path d="M${X(a)} ${Y(b)}L${X(c2)} ${Y(d)}" fill="none"${extra}/>`;
    const c = (fx, fy, rr, fill) => `<circle cx="${X(fx)}" cy="${Y(fy)}" r="${rr}" fill="${fill}"/>`;
    const e = (fx, fy, rx, ry, fill) => `<ellipse cx="${X(fx)}" cy="${Y(fy)}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
    const p = (d, fill) => `<path d="${d.replace(/([\d.]+),([\d.]+)/g, (m, a, b) => X(+a) + ' ' + Y(+b))}" fill="${fill}"/>`;
    const hatch = (fx, fy, fw, fh, n = 6) => { let s = ''; for (let i = 0; i < n; i++) { const t0 = i / n; s += l(fx + fw * t0, fy + fh, fx + fw * Math.min(1, t0 + .25), fy, ' class="hatch"'); } return s; };
    const shell = (wall, floor = 'url(#hfloor)') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${wall}" stroke="none"/>`
      + `<rect x="${x}" y="${Y(.86)}" width="${w}" height="${H(.14)}" fill="${floor}" stroke="none"/>` + l(0, .86, 1, .86)
      + `<rect x="${x}" y="${y}" width="${w}" height="${H(.12)}" fill="url(#hshade)" stroke="none" class="nosk"/>`;
    const win = (fx, fy, fw, fh, curtain) => r(fx, fy, fw, fh, '#F6F1E6', 1.5) + r(fx + .012, fy + .02, fw - .024, fh - .04, '#CFE4F2', 1, ' class="win-glass"')
      + l(fx + fw / 2, fy, fx + fw / 2, fy + fh) + l(fx, fy + fh * .45, fx + fw, fy + fh * .45) + r(fx - .015, fy + fh, fw + .03, .035, '#EFE5D2', 1)
      + (curtain ? p(`M${fx - .03},${fy - .02} L${fx + .035},${fy - .02} Q${fx + .015},${fy + fh * .5} ${fx + .04},${fy + fh + .04} L${fx - .03},${fy + fh + .04}Z`, curtain)
        + p(`M${fx + fw + .03},${fy - .02} L${fx + fw - .035},${fy - .02} Q${fx + fw - .015},${fy + fh * .5} ${fx + fw - .04},${fy + fh + .04} L${fx + fw + .03},${fy + fh + .04}Z`, curtain)
        + r(fx - .05, fy - .045, fw + .1, .025, '#8A5A3B', 1) : '');
    const blinds = (fx, fy, fw, fh) => r(fx, fy, fw, fh, '#F6F1E6', 1.5) + r(fx + .012, fy + .02, fw - .024, fh - .04, '#CFE4F2', 1, ' class="win-glass"')
      + r(fx + .012, fy + .02, fw - .024, fh * .45, '#EFE7D6', .5) + [1, 2, 3, 4].map(i => l(fx + .012, fy + .02 + fh * .09 * i, fx + fw - .012, fy + .02 + fh * .09 * i)).join('') + l(fx + fw - .03, fy + .02, fx + fw - .03, fy + fh * .7);
    const frame = (fx, fy, fw, fh, art) => r(fx, fy, fw, fh, '#B98B4E', 1) + r(fx + .012, fy + .02, fw - .024, fh - .04, '#F3EAD6', .5)
      + (art === 'land' ? p(`M${fx + .015},${fy + fh - .03} L${fx + fw * .4},${fy + fh * .45} L${fx + fw * .62},${fy + fh * .7} L${fx + fw * .78},${fy + fh * .5} L${fx + fw - .015},${fy + fh - .03}Z`, '#8FB08A') + c(fx + fw * .74, fy + fh * .32, 2.5, '#F0C36A')
        : e(fx + fw / 2, fy + fh / 2, 4, 6, '#D98C74') + e(fx + fw / 2 + .012, fy + fh / 2 + .03, 3, 4, '#8FB08A'));
    const plant = (fx, fy, s = 1) => r(fx - .03 * s, fy, .06 * s, .1 * s, '#C77A55', 1.5) + e(fx, fy - .02 * s, 9 * s, 7 * s, '#6E9B5E') + e(fx - .03 * s, fy - .06 * s, 6 * s, 8 * s, '#5A8A4E') + e(fx + .03 * s, fy - .07 * s, 6 * s, 9 * s, '#7FAE6C');
    const lamp = (fx, fy) => p(`M${fx - .035},${fy} L${fx + .035},${fy} L${fx + .022},${fy - .08} L${fx - .022},${fy - .08}Z`, '#F3E3C0') + l(fx, fy, fx, fy + .07);
    const pend = (fx, len = .16) => l(fx, 0, fx, len) + p(`M${fx - .04},${len + .07} L${fx + .04},${len + .07} L${fx + .025},${len} L${fx - .025},${len}Z`, '#F2C46D');
    const monitor = (fx, fy, fw = .14, fh = .15) => r(fx, fy, fw, fh, '#3E4C57', 2) + r(fx + .012, fy + .02, fw - .024, fh - .05, '#8DB4E4', 1, ' class="win-glass"') + r(fx + fw / 2 - .01, fy + fh, .02, .05, '#3E4C57', .5);
    const chair = (fx, fy, col) => r(fx, fy, .1, .16, col, 3) + r(fx - .01, fy + .14, .12, .05, col, 2) + l(fx + .05, fy + .19, fx + .05, .86) + l(fx, .86, fx + .1, .86);
    /* extra detail layer for the apartment + office rooms (the house keeps its own look) */
    const clock = (fx, fy, rr = 6) => c(fx, fy, rr, '#FBF8F1') + c(fx, fy, rr - 1.6, '#FFFFFF') + l(fx, fy, fx, fy - .03) + l(fx, fy, fx + .025, fy + .005) + c(fx, fy, 1, '#3B3029');
    const books = (fx, fy, cols) => cols.map((col, i) => r(fx + i * .028, fy - (i % 2 ? .07 : .085), .022, i % 2 ? .07 : .085, col, .3)).join('');
    const fairy = (fy, n = 7) => p(`M.03,${fy} Q.5,${fy + .06} .97,${fy}`, 'none') + Array.from({ length: n }, (_, i) => { const u = (i + .5) / n; return c(.03 + .94 * u, fy + .06 * 4 * u * (1 - u) * .5 + .012, 1.9, ['#F2C46D', '#E36A52', '#8DB4E4', '#9DB59A'][i % 4]); }).join('');
    const base = () => r(0, .835, 1, .025, '#FBF8F1', 0) + r(.9, .76, .03, .04, '#FFFFFF', .5);
    const more = () => {
      switch (R.type) {
        case 'bed': return base() + fairy(.05, 8)
          + r(.39, .36, .2, .02, '#A8734A', .5) + books(.4, .36, ['#D98C74', '#8FB2D6', '#F0C36A', '#9DB59A']) + e(.55, .335, 5, 4, '#6E9B5E') + r(.535, .335, .03, .025, '#C77A55', .5)
          + e(.69, .935, 4.5, 2, '#E8907A') + e(.735, .94, 4.5, 2, '#E8907A') + r(.13, .56, .05, .045, '#F2C46D', 2);
        case 'shower': return base()
          + c(.43, .15, 1.8, '#C9A35C') + r(.405, .16, .05, .2, '#E8907A', 1.5) + l(.405, .3, .455, .3) + r(.405, .31, .05, .015, '#FFFFFF', 0)
          + c(.22, .5, 3, '#FFFFFF') + c(.27, .56, 2.2, '#FFFFFF') + c(.18, .6, 2.6, '#FFFFFF') + c(.25, .66, 1.8, '#FFFFFF')
          + r(.89, .45, .03, .07, '#8DB4E4', 1) + l(.9, .45, .895, .41) + r(.52, .29, .03, .03, '#9DB59A', .5) + r(.8, .76, .1, .1, '#D9B07A', 2) + l(.8, .8, .9, .8);
        case 'kids': return base()
          + [[.25, .3], [.33, .26], [.4, .34], [.3, .4], [.5, .28]].map(([fx, fy], i) => `<g transform="translate(${X(fx) - 4} ${Y(fy) - 4}) scale(.33)"><path fill="${['#F2C46D', '#8DB4E4', '#F2C46D', '#E8907A', '#9DB59A'][i]}" d="${SPARK}"/></g>`).join('')
          + r(.74, .78, .07, .08, '#E36A52', 1) + r(.76, .7, .06, .08, '#6F9FD8', 1) + r(.75, .62, .05, .08, '#F2C46D', 1)
          + p(`M.6,.86 L.62,.82 L.68,.82 L.7,.86Z`, '#9DB59A') + c(.92, .62, 4, '#F2C46D') + l(.92, .66, .92, .76);
        case 'balcony': return fairy(.05, 9)
          + l(.17, 0, .17, .08) + p(`M.13,.08 L.21,.08 L.2,.14 L.14,.14Z`, '#C77A55') + e(.17, .07, 7, 4, '#6E9B5E') + p(`M.13,.1 Q.11,.2 .12,.26`, 'none') + p(`M.21,.1 Q.23,.18 .22,.24`, 'none')
          + e(.75, .94, 10, 3, '#E9B8A6') + r(.74, .6, .05, .04, '#F3EAD6', 1);
        case 'kitchen': return base()
          + e(.61, .555, W(.04), 4, '#E36A52') + p(`M.635,.55 L.665,.53`, 'none') + r(.6, .525, .02, .012, '#3B3029', .3)
          + r(.62, .64, .05, .09, '#E8907A', 1) + l(.62, .67, .67, .67)
          + r(.4, .51, .08, .07, '#D9DEE2', 2) + l(.42, .51, .42, .49) + l(.46, .51, .46, .49)
          + r(.06, .52, .05, .06, '#F3EAD6', 1) + r(.12, .5, .04, .08, '#B98B4E', 1)
          + e(.88, .935, 6, 2.2, '#8DB4E4') + c(.88, .925, 2, '#C9925E');
        case 'hall': return base() + pend(.55, .06)
          + r(.5, .6, .07, .06, '#6F9FD8', 2) + l(.52, .6, .535, .57) + l(.55, .6, .535, .57)
          + r(.44, .3, .02, .02, '#C9A35C', .3) + l(.45, .32, .45, .36) + e(.72, .935, 7, 2, '#8FB08A');
        case 'living': return base() + pend(.55, .06)
          + p(`M.78,.6 L.84,.6 L.84,.76 Q.81,.8 .78,.76Z`, '#E8907A') + l(.78, .7, .84, .7)
          + c(.5, .82, 2.6, '#FFFFFF') + r(.55, .815, .07, .025, '#8FB2D6', .5) + r(.555, .795, .06, .02, '#F2C46D', .5)
          + r(.22, .8, .07, .06, '#C9925E', 2) + c(.25, .79, 3, '#E36A52') + l(.255, .79, .3, .72);
        case 'bath': return base()
          + [[.16, .59], [.22, .565], [.28, .585], [.36, .57], [.44, .585], [.52, .56], [.57, .585]].map(([fx, fy]) => c(fx, fy, 4.2, '#FFFFFF')).join('')
          + r(.13, .54, .02, .05, '#F3EAD6', .5) + c(.14, .535, 1.6, '#F2C46D')
          + r(.88, .5, .03, .06, '#8DB4E4', 1) + e(.36, .935, 16, 2.6, '#8DB4E4');
        case 'mgr': return base() + clock(.56, .2)
          + c(.125, .085, 5, '#8DB4E4') + p(`M.105,.08 Q.125,.06 .145,.09`, 'none') + l(.125, .115, .125, .14)
          + r(.42, .545, .025, .055, '#3E4C57', .5) + l(.425, .545, .42, .52) + l(.435, .545, .44, .515)
          + e(.52, .935, 38, 3, '#C9925E');
        case 'wc': return base()
          + c(.33, .56, 3.4, '#FFFFFF') + l(.3, .56, .33, .56)
          + r(.66, .74, .06, .12, '#B9C3CB', 1.5) + l(.66, .77, .72, .77)
          + r(.8, .14, .12, .09, '#3F7A66', 1.5) + c(.86, .185, 2.4, '#FFFFFF');
        case 'meeting': return base() + clock(.9, .2, 5.5)
          + p(`M.24,.62 L.36,.62 L.37,.555 L.25,.555Z`, '#B9C3CB') + p(`M.56,.62 L.68,.62 L.69,.555 L.57,.555Z`, '#B9C3CB')
          + r(.75, .585, .05, .035, '#E8907A', .5) + r(.04, .36, .06, .1, '#F3EAD6', 1) + l(.05, .39, .09, .39) + l(.05, .42, .09, .42);
        case 'open': return base() + clock(.8, .2, 5.5) + pend(.8, .3)
          + p(`M.21,.56 Q.25,.5 .29,.56`, 'none') + r(.205, .55, .02, .035, '#3E4C57', 1) + r(.275, .55, .02, .035, '#3E4C57', 1)
          + r(.6, .57, .05, .05, '#FFFFFF', 1) + c(.665, .585, 2.2, '#F2C46D') + l(.34, .82, .36, .86);
        case 'storage': return base()
          + r(.62, .76, .075, .1, '#6F9FD8', 1.5) + l(.66, .28, .65, .8) + p(`M.62,.82 L.69,.82`, 'none') + e(.65, .8, 6, 2.5, '#F4F1EA')
          + r(.1, .05, .1, .05, '#F2C46D', 1) + r(.3, .06, .06, .04, '#E8907A', 1) + pend(.75, .06);
        case 'reception': return base() + clock(.58, .24)
          + r(.45, .5, .025, .06, '#8DB4E4', 1) + c(.455, .48, 2.6, '#E36A52') + c(.47, .485, 2.4, '#F2C46D') + l(.46, .5, .46, .485)
          + e(.79, .935, 30, 3, '#C9925E') + r(.7, .6, .08, .02, '#F3EAD6', .5);
        case 'stairs': return base()
          + plant(.49, .76, .55) + r(.06, .1, .12, .06, '#3F7A66', 1) + p(`M.09,.13 L.14,.13 L.125,.115`, 'none')
          + r(.64, .12, .16, .03, '#3E4C57', .5);
        case 'shop': return base()
          + p(`M.5,.86 L.5,.76 L.58,.76 L.58,.86Z`, '#E8907A') + p(`M.52,.76 Q.54,.71 .56,.76`, 'none')
          + r(.5, .3, .04, .05, '#F2C46D', .5) + r(.26, .3, .04, .05, '#FFFFFF', .5) + e(.3, .935, 26, 3, '#D9C7A2');
      }
      return '';
    };
    const main = (() => { switch (R.type) {
      case 'bed': return shell('url(#hwpSage)')
        + win(.62, .14, .26, .36, '#9DB59A') + frame(.16, .12, .2, .2, 'land')
        + e(.37, .9, 52, 6, '#D98C74')
        + p(`M.1,.86 L.1,.5 Q.1,.42 .2,.42 L.5,.42 Q.6,.42 .6,.5 L.6,.86Z`, '#8A5A3B')
        + r(.12, .6, .46, .2, '#FFFDF7', 3) + r(.24, .58, .36, .24, 'url(#hcheck)', 3) + r(.14, .54, .13, .08, '#FFFFFF', 3) + r(.13, .79, .48, .06, '#F2ECDF', 1)
        + r(.64, .66, .12, .2, '#A8734A', 1.5) + lamp(.7, .66) + plant(.9, .76, .9) + r(.66, .62, .05, .04, '#6F9FD8', .5) + r(.665, .6, .045, .025, '#E8907A', .5)
        + hatch(.12, .62, .46, .2, 7) + hatch(.64, .66, .12, .2, 3);
      case 'bed2': return shell('url(#hwpCream)')
        + win(.08, .16, .24, .36, '#EADBC0') + frame(.44, .14, .14, .2, 'flower')
        + r(.38, .58, .4, .22, '#FFFDF7', 3) + r(.5, .56, .28, .26, '#8FB2D6', 3) + r(.4, .53, .11, .07, '#fff', 3)
        + p(`M.355,.86 L.355,.5 Q.355,.42 .385,.42 Q.415,.42 .415,.5 L.415,.86Z`, '#A8734A') + r(.77, .6, .03, .26, '#A8734A', 1)
        + r(.83, .3, .13, .56, '#B98B4E', 1) + r(.845, .34, .1, .1, '#D98C74', .5) + r(.845, .47, .1, .1, '#8FB2D6', .5) + r(.845, .6, .1, .1, '#9DB59A', .5) + l(.83, .44, .96, .44) + l(.83, .57, .96, .57) + l(.83, .7, .96, .7)
        + e(.56, .92, 40, 5, '#C9DBF0') + plant(.2, .76, .8)
        + hatch(.38, .58, .4, .22, 6) + hatch(.83, .3, .13, .56, 4);
      case 'bath': return shell('#EAF0F1', 'url(#htile)') + r(0, .52, 1, .34, 'url(#htile)', 0, ' stroke="none"') + l(0, .52, 1, .52)
        + e(.5, .29, W(.13), H(.17), '#C9A35C') + e(.5, .29, W(.105), H(.14), '#DDEBF2')
        + win(.06, .12, .2, .3, '') + plant(.85, .44, .7)
        + p(`M.1,.6 L.62,.6 Q.62,.82 .5,.84 L.22,.84 Q.1,.82 .1,.6Z`, '#FFFFFF') + l(.1, .6, .62, .6) + c(.16, .87, 2.5, '#C9A35C') + c(.56, .87, 2.5, '#C9A35C')
        + p(`M.7,.56 L.9,.56 L.86,.62 L.74,.62Z`, '#FFFFFF') + r(.78, .62, .04, .24, '#FFFFFF', 1) + l(.8, .46, .8, .56)
        + r(.66, .36, .02, .14, '#C9A35C', 1) + r(.64, .4, .06, .14, '#E36A52', 1) + e(.52, .58, 5, 4, '#F2D06B') + c(.545, .55, 2.6, '#F2D06B')
        + hatch(.1, .6, .52, .24, 6);
      case 'kitchen': return shell('#F3E7D3') + r(0, .44, 1, .14, 'url(#htile)', 0, ' stroke="none"')
        + r(.04, .1, .3, .26, '#9DB59A', 1.5) + l(.19, .1, .19, .36) + c(.17, .3, 1.6, '#C9A35C') + c(.21, .3, 1.6, '#C9A35C')
        + win(.4, .1, .22, .3, '') + p(`M.38,.08 Q.51,.16 .64,.08 L.64,.06 L.38,.06Z`, '#D98C74')
        + r(.68, .1, .28, .26, '#9DB59A', 1.5) + l(.82, .1, .82, .36)
        + l(.06, .42, .34, .42) + c(.12, .47, 6, '#C77A55') + c(.2, .48, 7, '#B8683F') + c(.28, .47, 5, '#C77A55')
        + r(.02, .58, .96, .04, '#C9925E', 1) + r(.03, .62, .5, .24, '#9DB59A', 1) + l(.2, .62, .2, .86) + l(.37, .62, .37, .86)
        + r(.55, .58, .2, .28, '#3B4A57', 1.5) + r(.57, .66, .16, .14, '#1F2B35', 1) + c(.6, .6, 2, '#C9A35C') + c(.65, .6, 2, '#C9A35C') + c(.7, .6, 2, '#C9A35C')
        + r(.77, .62, .2, .24, '#9DB59A', 1) + l(.87, .62, .87, .86)
        + e(.88, .565, 8, 3.5, '#F3EAD6') + c(.86, .545, 3, '#E36A52') + c(.9, .545, 3, '#F0C36A') + plant(.51, .4, .55)
        + hatch(.03, .62, .5, .24, 8) + hatch(.77, .62, .2, .24, 3);
      case 'living': return shell('url(#hwpBlue)')
        + win(.08, .12, .24, .38, '#E9D9B8') + frame(.42, .14, .22, .2, 'land') + frame(.68, .18, .1, .14, 'flower')
        + e(.48, .93, 70, 6, '#D9C7A2')
        + r(.34, .54, .46, .14, '#8DAA8A', 6) + r(.32, .64, .5, .18, '#7E9C7B', 6) + r(.3, .6, .06, .22, '#7E9C7B', 4) + r(.78, .6, .06, .22, '#7E9C7B', 4)
        + r(.4, .58, .1, .08, '#F3EAD6', 3) + r(.64, .58, .1, .08, '#E9B8A6', 3)
        + r(.44, .84, .22, .04, '#B07C4D', 1)
        + l(.9, .3, .9, .86) + p(`M.86,.3 L.94,.3 L.92,.22 L.88,.22Z`, '#F3E3C0') + plant(.14, .76, 1.1)
        + e(.6, .62, 13, 6, '#E3A062') + c(.545, .6, 5, '#E3A062') + p(`M.53,.585 L.535,.55 L.548,.578Z`, '#E3A062') + l(.64, .64, .68, .6)
        + hatch(.32, .64, .5, .18, 7);
      case 'office': return shell('#EFE3CC')
        + p(`M0,0 L.13,0 L0,.72Z`, '#D9C7A7') + p(`M1,0 L.87,0 L1,.72Z`, '#D9C7A7')
        + c(.5, .38, 14, '#F6F1E6') + c(.5, .38, 10.5, '#CFE4F2') + l(.5, .23, .5, .53) + l(.469, .38, .531, .38)
        + r(.15, .56, .23, .06, '#B07C4D', 1) + l(.17, .62, .17, .86) + l(.36, .62, .36, .86)
        + p(`M.2,.56 L.27,.56 L.28,.36 L.21,.36Z`, '#3E4C57') + r(.3, .5, .025, .06, '#E8907A', .5)
        + r(.4, .42, .018, .3, '#6F9FD8', 1) + r(.36, .66, .06, .05, '#6F9FD8', 1) + l(.37, .71, .37, .86) + l(.41, .71, .41, .86)
        + r(.66, .22, .19, .64, '#B98B4E', 1) + l(.66, .44, .85, .44) + l(.66, .65, .85, .65)
        + r(.68, .28, .02, .16, '#D98C74', .3) + r(.705, .3, .02, .14, '#8FB2D6', .3) + r(.73, .27, .02, .17, '#9DB59A', .3) + r(.76, .3, .02, .14, '#F0C36A', .3)
        + r(.69, .49, .025, .16, '#F0C36A', .3) + r(.72, .5, .02, .15, '#D98C74', .3) + r(.79, .5, .03, .15, '#8FB2D6', .3)
        + e(.5, .93, 42, 3, '#C9DBF0') + plant(.44, .8, .5)
        + hatch(.15, .56, .23, .3, 3) + hatch(.66, .22, .19, .64, 4);
      case 'kids': {
        const flags = [.1, .3, .5, .7, .9].map((u, i) => { const fx = .04 + .52 * u, fy = .1 + .24 * u * (1 - u); return p(`M${(fx - .028).toFixed(3)},${fy.toFixed(3)} L${(fx + .028).toFixed(3)},${fy.toFixed(3)} L${fx.toFixed(3)},${(fy + .09).toFixed(3)}Z`, ['#E36A52', '#F2C46D', '#6F9FD8', '#9DB59A', '#E8907A'][i]); }).join('');
        return shell('url(#hwpKids)')
          + p(`M.04,.1 Q.3,.22 .56,.1`, 'none') + flags
          + win(.66, .16, .24, .34, '#F2C46D')
          + e(.42, .93, 46, 5, '#F4C25B')
          + p(`M.06,.86 L.06,.52 Q.06,.46 .12,.46 L.14,.46 Q.19,.46 .19,.52 L.19,.86Z`, '#6F9FD8')
          + r(.08, .66, .4, .13, '#FFFDF7', 3) + r(.21, .63, .27, .16, '#F2C46D', 3) + c(.28, .7, 2, '#E36A52') + c(.36, .67, 2, '#E36A52') + c(.43, .72, 2, '#E36A52')
          + r(.1, .6, .1, .07, '#FFFFFF', 3) + r(.46, .66, .03, .2, '#6F9FD8', 1)
          + r(.56, .7, .15, .16, '#E36A52', 1.5) + l(.56, .76, .71, .76)
          + e(.635, .655, 7, 6, '#C9925E') + c(.635, .6, 5, '#C9925E') + c(.615, .565, 2, '#C9925E') + c(.655, .565, 2, '#C9925E')
          + c(.84, .82, 6, '#6F9FD8') + p(`M.8,.82 Q.84,.78 .88,.82`, 'none')
          + hatch(.08, .63, .4, .16, 6) + hatch(.56, .7, .15, .16, 3);
      }
      case 'shower': return shell('#EAF0F1', 'url(#htile)') + r(0, .4, 1, .46, 'url(#htile)', 0, ' stroke="none"') + l(0, .4, 1, .4)
        + l(.12, .1, .12, .28) + l(.12, .1, .2, .1) + p(`M.08,.28 L.17,.28 L.15,.33 L.1,.33Z`, '#C9A35C')
        + l(.11, .38, .1, .46) + l(.14, .38, .14, .48) + l(.17, .38, .18, .46)
        + r(.05, .82, .32, .04, '#FFFFFF', 1) + r(.36, .22, .02, .6, '#CFE4F2', 1, ' class="win-glass"')
        + r(.48, .42, .22, .025, '#B98B4E', 1) + r(.5, .32, .075, .1, '#8FB2D6', 2) + r(.59, .34, .075, .08, '#F2C46D', 2)
        + r(.48, .56, .22, .3, '#FFFFFF', 2) + l(.48, .62, .7, .62) + c(.66, .59, 1.6, '#E36A52') + c(.59, .74, 11, '#DDE5E8') + c(.59, .74, 8, '#CFE4F2')
        + e(.86, .28, W(.075), H(.13), '#C9A35C') + e(.86, .28, W(.058), H(.105), '#DDEBF2')
        + p(`M.76,.52 L.96,.52 L.93,.58 L.79,.58Z`, '#FFFFFF') + r(.84, .58, .04, .28, '#FFFFFF', 1) + l(.86, .46, .86, .52)
        + r(.08, .88, .2, .035, '#8FB2D6', 1)
        + hatch(.48, .56, .22, .3, 4);
      case 'hall': return shell('url(#hwpCream)')
        /* front door with fanlight, coats on hooks, bench with shoes; stairs up in a house, a tall mirror + umbrella in a flat */
        + p(`M.1,.86 L.1,.3 Q.26,.1 .42,.3 L.42,.86Z`, '#EFE5D2')
        + r(.13, .3, .26, .56, '#3F6E5A', 1) + p(`M.13,.3 Q.26,.15 .39,.3Z`, '#CFE4F2') + l(.26, .19, .26, .3)
        + r(.16, .36, .2, .18, '#4F8466', 1) + r(.16, .58, .2, .24, '#4F8466', 1) + c(.35, .6, 2.4, '#C9A35C')
        + r(.14, .87, .24, .04, '#C77A55', 1)
        + r(.46, .2, .17, .025, '#8A5A3B', 1) + c(.49, .24, 1.8, '#C9A35C') + c(.6, .24, 1.8, '#C9A35C')
        + p(`M.47,.24 L.51,.24 L.535,.5 L.445,.5Z`, '#E36A52') + p(`M.58,.24 L.62,.24 L.64,.44 L.56,.44Z`, '#8FB2D6')
        + r(.46, .66, .18, .04, '#B07C4D', 1) + l(.48, .7, .48, .86) + l(.62, .7, .62, .86)
        + e(.5, .84, 6, 2.6, '#3B3029') + e(.56, .84, 6, 2.6, '#8A5A3B')
        + (R.flat
          ? r(.72, .16, .16, .5, '#B98B4E', 3) + r(.735, .18, .13, .46, '#DCEBF2', 2, ' class="win-glass"') + l(.75, .26, .8, .2) + r(.7, .66, .2, .2, '#A8734A', 1) + l(.7, .76, .9, .76) + c(.8, .71, 1.6, '#C9A35C') + c(.8, .81, 1.6, '#C9A35C')
            + r(.92, .6, .05, .26, '#6F9FD8', 1) + l(.945, .6, .945, .5) + p(`M.945,.5 Q.97,.48 .975,.52`, 'none')
          : p(`M.68,.86 L.68,.78 L.74,.78 L.74,.68 L.8,.68 L.8,.58 L.86,.58 L.86,.48 L.92,.48 L.92,.38 L.98,.38 L.98,.28 L1,.28 L1,.86Z`, '#D9B07A')
            + l(.68, .62, 1, .16) + l(.71, .58, .71, .78) + l(.83, .42, .83, .58) + l(.95, .25, .95, .38))
        + hatch(.13, .3, .26, .56, 5);
      case 'balcony': return shell('#EADFCB')
        + r(.36, .14, .26, .72, '#F6F1E6', 1.5) + r(.38, .17, .22, .69, '#CFE4F2', 1, ' class="win-glass"') + l(.49, .17, .49, .86) + c(.47, .55, 1.6, '#C9A35C')
        + win(.07, .18, .2, .3, '')
        + l(.66, .12, .97, .12) + r(.69, .13, .06, .11, '#E36A52', 1) + r(.78, .13, .05, .08, '#8FB2D6', 1) + r(.86, .13, .07, .13, '#F2C46D', 1)
        + plant(.12, .72, .9) + r(.22, .74, .08, .12, '#C77A55', 1) + e(.26, .71, 9, 5, '#6E9B5E') + c(.235, .68, 3, '#E36A52') + c(.26, .66, 3, '#F2C46D') + c(.285, .69, 3, '#E36A52')
        + r(.7, .64, .13, .035, '#3E6E5A', 1) + r(.8, .44, .025, .23, '#3E6E5A', 1) + l(.71, .675, .71, .86) + l(.815, .675, .815, .86)
        + e(.9, .72, 7, 3, '#F3EAD6') + r(.885, .66, .03, .05, '#FFFFFF', .5) + l(.9, .725, .9, .86)
        + r(0, .54, 1, .028, '#4A3B33', 1) + r(0, .835, 1, .025, '#4A3B33', 1)
        + Array.from({ length: 16 }, (_, i) => r(.03 + i * .063, .568, .009, .267, '#4A3B33', 0)).join('')
        + Array.from({ length: 8 }, (_, i) => c(.06 + i * .126, .7, 3.4, 'none')).join('');
      /* ----- office rooms ----- */
      case 'mgr': return shell('#EDE6DA', 'url(#hcarpet)')
        /* bookcase, framed diploma, big desk with a laptop, leather chair, window with blinds, a plant */
        + r(.04, .14, .17, .72, '#8A5A3B', 1) + l(.04, .32, .21, .32) + l(.04, .5, .21, .5) + l(.04, .68, .21, .68)
        + r(.06, .2, .025, .11, '#D98C74', .3) + r(.09, .22, .02, .09, '#8FB2D6', .3) + r(.115, .19, .025, .12, '#F0C36A', .3) + r(.15, .38, .04, .11, '#9DB59A', .3) + r(.07, .55, .1, .12, '#F3EAD6', .5) + plant(.12, .78, .45)
        + frame(.3, .14, .14, .18, 'flower') + blinds(.72, .12, .22, .38)
        + r(.46, .34, .13, .3, '#5B3B2A', 5) + r(.44, .58, .17, .06, '#5B3B2A', 3)
        + r(.3, .6, .44, .05, '#8A5A3B', 1) + r(.32, .65, .4, .21, '#A8734A', 1) + l(.52, .65, .52, .86)
        + p(`M.5,.6 L.6,.6 L.62,.5 L.52,.5Z`, '#B9C3CB') + r(.36, .56, .06, .04, '#F3EAD6', .5) + c(.68, .57, 3, '#6F9FD8')
        + plant(.86, .76, .8)
        + hatch(.32, .65, .4, .21, 6) + hatch(.04, .14, .17, .72, 4);
      case 'wc': return shell('#EAF0F1', 'url(#htile)') + r(0, .42, 1, .44, 'url(#htile)', 0, ' stroke="none"') + l(0, .42, 1, .42)
        /* office restroom: toilet with a cistern, basin with mirror, hand dryer, paper towels, a soap pump */
        + r(.1, .46, .16, .16, '#FFFFFF', 2) + p(`M.08,.64 L.3,.64 Q.3,.78 .22,.8 L.22,.86 L.14,.86 L.14,.8 Q.08,.78 .08,.64Z`, '#FFFFFF') + r(.08, .62, .22, .03, '#E9EEF0', 1)
        + r(.38, .1, .03, .7, '#CFDCDD', 1)
        + r(.5, .14, .22, .3, '#C9A35C', 3) + r(.515, .16, .19, .26, '#DDEBF2', 2, ' class="win-glass"') + l(.53, .24, .58, .18)
        + p(`M.48,.52 L.74,.52 L.7,.6 L.52,.6Z`, '#FFFFFF') + r(.59, .6, .04, .26, '#FFFFFF', 1) + l(.61, .46, .61, .52) + r(.66, .45, .025, .07, '#9DB59A', 1)
        + r(.8, .3, .12, .14, '#DCE3EA', 2) + l(.84, .44, .84, .48) + r(.8, .56, .12, .16, '#FFFFFF', 2) + r(.82, .72, .08, .06, '#F3EAD6', .5)
        + c(.2, .2, 6, '#6F9FD8') + plant(.92, .36, .45)
        + hatch(.08, .64, .22, .2, 3);
      case 'meeting': return shell('#E6ECEF', 'url(#hcarpet)')
        /* screen with a chart, long table, chairs, pendant lamps, a plant */
        + pend(.3, .1) + pend(.7, .1)
        + r(.32, .16, .36, .26, '#3E4C57', 2) + r(.34, .19, .32, .2, '#EAF2F8', 1) + r(.37, .31, .04, .07, '#9DB59A', .5) + r(.43, .27, .04, .11, '#6F9FD8', .5) + r(.49, .24, .04, .14, '#F2C46D', .5) + r(.55, .21, .04, .17, '#E8907A', .5)
        + [.16, .32, .52, .68].map((fx, i) => r(fx, .46, .12, .18, ['#6F9FD8', '#E8907A', '#6F9FD8', '#E8907A'][i], 4)).join('')
        + r(.1, .62, .8, .05, '#B07C4D', 1) + l(.14, .67, .14, .86) + l(.86, .67, .86, .86) + r(.13, .67, .74, .04, '#9C6A40', 0)
        + r(.2, .585, .08, .035, '#F3EAD6', .5) + r(.44, .585, .07, .035, '#F3EAD6', .5) + c(.66, .6, 2.5, '#FFFFFF') + c(.72, .6, 2.5, '#FFFFFF')
        + plant(.93, .8, .7)
        + hatch(.1, .62, .8, .09, 8);
      case 'open': return shell('#EEF1F2', 'url(#hcarpet)')
        /* two desks with monitors and chairs, a pinboard with sticky notes, a big window, plants */
        + blinds(.4, .1, .24, .34)
        + r(.06, .14, .26, .26, '#D9B07A', 1.5) + r(.09, .18, .06, .07, '#F2C46D', .5) + r(.17, .17, .06, .07, '#9DB59A', .5) + r(.24, .2, .05, .06, '#E8907A', .5) + r(.11, .29, .07, .07, '#8DB4E4', .5) + r(.21, .3, .06, .06, '#F2C46D', .5)
        + chair(.18, .5, '#3E4C57') + chair(.72, .5, '#3F7A66')
        + r(.04, .62, .42, .04, '#C99563', 1) + l(.06, .66, .06, .86) + l(.44, .66, .44, .86) + monitor(.12, .45) + r(.3, .57, .08, .05, '#F3EAD6', .5)
        + r(.54, .62, .42, .04, '#C99563', 1) + l(.56, .66, .56, .86) + l(.94, .66, .94, .86) + monitor(.62, .45) + monitor(.78, .47, .1, .12) + c(.9, .6, 3, '#E36A52')
        + plant(.5, .8, .7) + plant(.92, .36, .5)
        + hatch(.04, .62, .42, .04, 4) + hatch(.54, .62, .42, .04, 4);
      case 'storage': return shell('#E9E4DA', '#C8C3BA')
        /* metal shelving with labelled boxes, a hand truck, a ladder */
        + r(.05, .12, .56, .74, 'none') + l(.05, .12, .05, .86) + l(.61, .12, .61, .86) + l(.05, .32, .61, .32) + l(.05, .56, .61, .56) + l(.05, .8, .61, .8)
        + [[.07, .2, .16, .12], [.25, .22, .14, .1], [.41, .18, .18, .14], [.08, .42, .2, .14], [.3, .44, .12, .12], [.44, .4, .15, .16], [.07, .66, .17, .14], [.27, .68, .14, .12], [.43, .64, .16, .16]]
          .map((b, i) => r(b[0], b[1], b[2], b[3], i % 3 ? '#D9B07A' : '#C99563', 1) + l(b[0] + b[2] / 2, b[1], b[0] + b[2] / 2, b[1] + b[3] * .3)).join('')
        + r(.12, .45, .06, .04, '#FFFFFF', .5) + r(.48, .67, .06, .04, '#FFFFFF', .5)
        + l(.7, .86, .74, .22) + l(.82, .86, .78, .22) + l(.715, .7, .805, .7) + l(.725, .55, .795, .55) + l(.735, .4, .79, .4)
        + r(.86, .44, .02, .4, '#3E4C57', 1) + r(.86, .78, .1, .03, '#3E4C57', 1) + r(.875, .6, .09, .18, '#D9B07A', 1) + c(.88, .84, 3.5, '#3E4C57')
        + hatch(.07, .2, .52, .6, 7);
      case 'reception': return shell('#F1EDE5', 'url(#hcarpet)')
        /* curved reception desk in brand green, the sparkle on the wall, pendant lamps, a waiting sofa, plants */
        + pend(.2, .12) + pend(.42, .12)
        + `<g transform="translate(${X(.27) - 11} ${Y(.24) - 11}) scale(.9)"><path fill="#5DB37F" d="${SPARK}"/></g>`
        + p(`M.06,.86 L.06,.58 Q.3,.5 .54,.58 L.54,.86Z`, '#3F7A66') + p(`M.04,.6 Q.3,.5 .56,.6 L.56,.56 Q.3,.46 .04,.56Z`, '#F3EAD6')
        + l(.06, .7, .54, .7) + monitor(.36, .38, .1, .11) + c(.14, .53, 3, '#E36A52')
        + r(.64, .62, .3, .1, '#8DAA8A', 5) + r(.62, .7, .34, .12, '#7E9C7B', 5) + r(.66, .66, .07, .06, '#F3EAD6', 3)
        + r(.68, .16, .2, .26, '#B98B4E', 1) + r(.695, .18, .17, .22, '#F3EAD6', .5) + p(`M.7,.38 L.76,.26 L.8,.32 L.83,.28 L.86,.38Z`, '#8FB08A')
        + plant(.97, .8, .8) + plant(.6, .8, .6)
        + hatch(.06, .62, .48, .24, 6);
      case 'stairs': return shell('#E6E2D8', '#C8C3BA')
        /* stairs going up, a lift with steel doors and a floor sign */
        + p(`M.04,.86 L.04,.76 L.12,.76 L.12,.66 L.2,.66 L.2,.56 L.28,.56 L.28,.46 L.36,.46 L.36,.36 L.44,.36 L.44,.86Z`, '#CFC6B6')
        + l(.04, .62, .46, .2) + l(.08, .58, .08, .76) + l(.24, .42, .24, .56) + l(.4, .26, .4, .36)
        + r(.54, .2, .38, .66, '#B9C3CB', 2) + r(.56, .3, .165, .56, '#DCE3EA', 1, ' class="win-glass"') + r(.735, .3, .165, .56, '#DCE3EA', 1, ' class="win-glass"')
        + r(.66, .22, .14, .06, '#3E4C57', 1) + c(.73, .25, 2.2, '#7CD39A') + r(.94, .5, .03, .08, '#3E4C57', 1) + c(.955, .52, 1.5, '#F2C46D') + c(.955, .56, 1.5, '#F2C46D')
        + hatch(.04, .46, .4, .4, 5);
      case 'shop': return shell('#F4ECE0', 'url(#hfloor)')
        /* showroom: clothes rail, display table with folded things, a mannequin, a long mirror, lamps */
        + pend(.25, .08) + pend(.6, .08)
        + l(.06, .26, .5, .26) + l(.08, .26, .08, .86) + l(.48, .26, .48, .86)
        + [['#E8907A', .1], ['#6F9FD8', .18], ['#F2C46D', .26], ['#9DB59A', .34], ['#E36A52', .42]].map(g => p(`M${g[1]},.27 L${g[1] + .06},.27 L${g[1] + .07},.6 L${g[1] - .01},.6Z`, g[0])).join('')
        + r(.12, .7, .32, .05, '#B07C4D', 1) + l(.14, .75, .14, .86) + l(.42, .75, .42, .86) + r(.16, .64, .1, .06, '#6F9FD8', 1) + r(.28, .65, .1, .05, '#F3EAD6', 1) + r(.29, .61, .08, .04, '#E8907A', 1)
        + c(.64, .3, 7, '#F3EAD6') + p(`M.58,.36 L.7,.36 L.72,.62 L.56,.62Z`, '#3F7A66') + l(.64, .62, .64, .84) + l(.6, .86, .68, .86)
        + r(.8, .16, .14, .7, '#B98B4E', 3) + r(.815, .18, .11, .66, '#DCEBF2', 2, ' class="win-glass"') + l(.83, .3, .88, .22)
        + plant(.96, .78, .5)
        + hatch(.12, .7, .32, .05, 3);
      case 'lawn': {
        /* front lawn: mown stripes, flower edge, a little push mower; pencil = long untidy grass */
        let st = '';
        for (let i = 0; i < 12; i++) st += p(`M${(i / 12).toFixed(3)},1 L${((i + .9) / 12).toFixed(3)},1 L${((i + 1.3) / 12).toFixed(3)},.12 L${((i + .4) / 12).toFixed(3)},.12Z`, i % 2 ? '#8DBE73' : '#A5CF86');
        return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#9CC97F" stroke="none"/>` + st
          + [.04, .1, .17, .25, .33, .41, .58, .66, .74, .9, .96].map((u, i) => c(u, .14, 3, ['#E36A52', '#F4F1EA', '#F2C46D'][i % 3])).join('')
          + r(.8, .42, .09, .3, '#6E9F6E', 3) + c(.81, .78, 4, '#3E4C57') + c(.88, .78, 4, '#3E4C57') + l(.8, .48, .74, .02) + l(.725, .02, .755, .02)
          + l(.5, .7, .49, .5) + l(.52, .7, .53, .48) + l(.55, .7, .555, .52);
      }
    } return ''; })();
    return main + (rich && main ? more() : '');
  }
  /* shared paint defs for every building (one copy per page) */
  function bldDefs() {
    const rr = (() => { let q = 17; return () => (q = (q * 9301 + 49297) % 233280) / 233280; })();
    const BR = ['#B45A41', '#A9523B', '#BE664A', '#C27052', '#A34A35', '#B85F45', '#C9785A', '#AD563E'];
    let bricks = '';
    for (let row = 0; row < 8; row++) for (let i = -1; i < 6; i++) { const x = i * 32 + (row % 2 ? 16 : 0); bricks += `<rect x="${x + 1}" y="${row * 16 + 1}" width="${30 - rr() * 2}" height="14" rx="1.5" fill="${BR[Math.floor(rr() * BR.length)]}" opacity="${(.85 + rr() * .15).toFixed(2)}"/>`; }
    const SL = ['#64748A', '#5B6B80', '#6E7F95', '#56667A', '#6A7A8F'];
    let slates = '';
    for (let row = 0; row < 6; row++) for (let i = -1; i < 7; i++) { const x = i * 22 + (row % 2 ? 11 : 0); slates += `<path d="M${x} ${row * 12}h21v9q-10.5 5-21 0Z" fill="${SL[Math.floor(rr() * SL.length)]}" stroke="#46556A" stroke-width=".6"/>`; }
    let plaster = '';
    for (let i = 0; i < 70; i++) plaster += `<circle cx="${(rr() * 160).toFixed(0)}" cy="${(rr() * 160).toFixed(0)}" r="${(1 + rr() * 5).toFixed(1)}" fill="${rr() > .5 ? '#DDB892' : '#F1D9BB'}" opacity="${(.25 + rr() * .4).toFixed(2)}"/>`;
    let stone = '';
    for (let row = 0; row < 4; row++) for (let i = -1; i < 3; i++) { const x = i * 80 + (row % 2 ? 40 : 0); stone += `<rect x="${x + 1}" y="${row * 30 + 1}" width="78" height="28" fill="${['#E8E5DE', '#E1DDD4', '#ECE9E2', '#DED9CF'][Math.floor(rr() * 4)]}"/>`; }
    const TL = ['#C8643F', '#BF5A37', '#D0714B', '#B9573A', '#C96A45'];
    let tiles = '';
    for (let row = 0; row < 6; row++) for (let i = -1; i < 7; i++) { const x = i * 22 + (row % 2 ? 11 : 0); tiles += `<path d="M${x} ${row * 12}h21v9q-10.5 6-21 0Z" fill="${TL[Math.floor(rr() * TL.length)]}" stroke="#9A4A2E" stroke-width=".6"/>`; }
    let peach = '';
    for (let i = 0; i < 70; i++) peach += `<circle cx="${(rr() * 160).toFixed(0)}" cy="${(rr() * 160).toFixed(0)}" r="${(1 + rr() * 5).toFixed(1)}" fill="${rr() > .5 ? '#EDBF95' : '#FBE3C9'}" opacity="${(.3 + rr() * .4).toFixed(2)}"/>`;
    return `<svg class="house__defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>
      <filter id="hpencil" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="1" seed="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G"/></filter>
      <pattern id="hbrick" width="192" height="128" patternUnits="userSpaceOnUse"><rect width="192" height="128" fill="#E1BBA6"/>${bricks}</pattern>
      <pattern id="hslate" width="154" height="72" patternUnits="userSpaceOnUse"><rect width="154" height="72" fill="#4E5D71"/>${slates}</pattern>
      <pattern id="hplaster" width="160" height="160" patternUnits="userSpaceOnUse"><rect width="160" height="160" fill="#EBCDA9"/>${plaster}</pattern>
      <pattern id="htiles" width="132" height="72" patternUnits="userSpaceOnUse"><rect width="132" height="72" fill="#B9573A"/>${tiles}</pattern>
      <pattern id="hpeach" width="160" height="160" patternUnits="userSpaceOnUse"><rect width="160" height="160" fill="#F6D3AF"/>${peach}</pattern>
      <pattern id="hstone" width="160" height="120" patternUnits="userSpaceOnUse"><rect width="160" height="120" fill="#CFCAC0"/>${stone}</pattern>
      <linearGradient id="hside" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFF4DC" stop-opacity=".22"/><stop offset=".55" stop-color="#FFF4DC" stop-opacity="0"/><stop offset="1" stop-color="#3B2016" stop-opacity=".22"/></linearGradient>
      <pattern id="hfloor" width="44" height="12" patternUnits="userSpaceOnUse"><rect width="44" height="12" fill="#C99563"/><path d="M0 6H44M0 12H44M14 0V6M36 6V12" stroke="#AE7B4C" stroke-width=".8"/></pattern>
      <pattern id="hcarpet" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#8C9BAA"/><path d="M0 5h10M5 0v10" stroke="#7F8E9D" stroke-width="1"/></pattern>
      <pattern id="htile" width="13" height="13" patternUnits="userSpaceOnUse"><rect width="13" height="13" fill="#F1F5F4"/><path d="M0 .5H13M.5 0V13" stroke="#CFDCDD" stroke-width="1"/></pattern>
      <pattern id="hwpSage" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#E3EADB"/><path d="M3 0V12" stroke="#D2DDC6" stroke-width="2"/><path d="M9 0V12" stroke="#EBF0E5" stroke-width="1"/></pattern>
      <pattern id="hwpCream" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#F4EAD8"/><circle cx="4" cy="4" r="1.3" fill="#E2CFAE"/><circle cx="12" cy="12" r="1.3" fill="#E9D6B6"/></pattern>
      <pattern id="hwpBlue" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#E2E9EC"/><path d="M7 0V14" stroke="#D4DEE3" stroke-width="3"/></pattern>
      <pattern id="hwpKids" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#F6ECCD"/><path d="M5 2.5l1 2.1 2.2.3-1.6 1.5.4 2.2L5 7.5 3 8.6l.4-2.2L1.8 4.9 4 4.6Z" fill="#EAD59C"/><circle cx="13.5" cy="13" r="1.2" fill="#E9CFA0"/></pattern>
      <pattern id="hcheck" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#B6CDAE"/><rect width="5" height="5" fill="#9DBA93"/><rect x="5" y="5" width="5" height="5" fill="#9DBA93"/></pattern>
      <pattern id="hwalk" width="40" height="20" patternUnits="userSpaceOnUse"><rect width="40" height="20" fill="#D3A088"/><rect x="2" y="2" width="16" height="7" fill="#C99079" opacity=".6"/><path d="M0 .5H40M0 10.5H40M20 0V10M0 10V20M40 10V20" stroke="#E5C3B2" stroke-width="1"/></pattern>
      <linearGradient id="hshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B2A1E" stop-opacity=".18"/><stop offset="1" stop-color="#3B2A1E" stop-opacity="0"/></linearGradient>
      <radialGradient id="hglow" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#FFD98A" stop-opacity=".85"/><stop offset="1" stop-color="#FFB85C" stop-opacity="0"/></radialGradient>
    </defs></svg>`;
  }
  /* small painted pieces shared by the three street scenes */
  const bush = (cx, cy, s, flip) => { const f = flip ? -1 : 1; return `<g transform="translate(${cx} ${cy}) scale(${s * f} ${s})">
    <ellipse cx="0" cy="0" rx="46" ry="34" fill="#5C8A4F"/><ellipse cx="-28" cy="8" rx="30" ry="24" fill="#6E9B5E"/><ellipse cx="26" cy="10" rx="32" ry="22" fill="#4F7C45"/>
    ${[[-30, -6], [-12, -18], [8, -12], [26, -4], [-4, 4], [16, 8], [-22, 12]].map(([a, b], i) => `<g transform="translate(${a} ${b})"><circle r="9" fill="${i % 3 ? '#F4F1EA' : '#D5E2F2'}"/><circle cx="-3" cy="-2" r="3" fill="#fff"/><circle cx="3" cy="2" r="2.5" fill="${i % 3 ? '#E6E0D2' : '#B9CDE8'}"/></g>`).join('')}</g>`; };
  const tree = (cx, cy, s) => `<g transform="translate(${cx} ${cy}) scale(${s})"><path d="M-7 0h14l-3-90h-8Z" fill="#8A5A3B"/><path d="M-4-60l-22-20M3-74l18-16" fill="none" class="ln"/>
    <ellipse cx="0" cy="-118" rx="58" ry="46" fill="#5C8A4F"/><ellipse cx="-34" cy="-96" rx="34" ry="28" fill="#6E9B5E"/><ellipse cx="32" cy="-98" rx="36" ry="28" fill="#4F7C45"/><ellipse cx="6" cy="-148" rx="36" ry="26" fill="#6E9B5E"/>
    <circle cx="-20" cy="-124" r="4" fill="#E36A52"/><circle cx="22" cy="-110" r="4" fill="#E36A52"/><circle cx="4" cy="-140" r="3.5" fill="#E36A52"/></g>`;
  const birds = d => `<g filter="url(#kw-line-s)" fill="none" stroke="#3B3029" stroke-width="1.4" stroke-linecap="round"><path d="${d}"/></g>`;
  const potFlowers = (x, yy) => `<g transform="translate(${x} ${yy})"><path d="M-16 0 L16 0 L12 -26 L-12 -26Z" fill="#C77A55"/><ellipse cx="0" cy="-34" rx="20" ry="14" fill="#5C8A4F"/><circle cx="-8" cy="-40" r="5" fill="#E36A52"/><circle cx="6" cy="-42" r="5" fill="#F4F1EA"/><circle cx="2" cy="-32" r="4" fill="#E36A52"/></g>`;
  /* street-side window for the apartment block's upper floors */
  const fwin = (cx, top, extra) => `<rect x="${cx - 36}" y="${top}" width="72" height="66" rx="2" fill="#F6F1E6" stroke="#BFAE90"/><rect x="${cx - 31}" y="${top + 5}" width="62" height="56" fill="#CFE4F2" class="win-glass"/>`
    + `<path d="M${cx} ${top + 5}V${top + 61}M${cx - 31} ${top + 26}H${cx + 31}" stroke="#F6F1E6" stroke-width="4"/><rect x="${cx - 40}" y="${top + 64}" width="80" height="6" fill="#E2D3B6"/>` + (extra || '');
  function extHouse() {
    const dentils = Array.from({ length: 34 }, (_, i) => `<rect x="${76 + i * 19.4}" y="192" width="9" height="7" fill="#E2D6BF"/>`).join('');
    const ivy = (() => { let s = '<path d="M76 700C66 640 96 600 82 540S100 450 88 400" fill="none" class="ln"/>'; const pts = [[78, 690], [70, 660], [84, 640], [74, 610], [88, 586], [80, 556], [92, 530], [84, 500], [96, 476], [86, 450], [94, 424], [86, 404]]; pts.forEach(([x, y], i) => { s += `<ellipse cx="${x + (i % 2 ? 7 : -7)}" cy="${y}" rx="8" ry="5" transform="rotate(${i % 2 ? 30 : -30} ${x} ${y})" fill="${['#5F9468', '#6E9F6E', '#4F8460'][i % 3]}"/>`; }); return s; })();
    return {
      clip: '<path d="M58 184 L150 92 L650 92 L742 184 Z"/><rect x="58" y="178" width="684" height="522"/><rect x="592" y="12" width="66" height="102"/>',
      back: `<g filter="url(#kw-wob-s)">
        <rect x="0" y="700" width="800" height="60" fill="url(#hwalk)"/><path d="M0 700H800" stroke="#B9846C" stroke-width="2"/>
        <rect x="598" y="34" width="54" height="80" fill="url(#hbrick)" stroke="#7A3A28" stroke-width="1.5"/><rect x="592" y="26" width="66" height="12" fill="#8E4430"/>
        <rect x="604" y="12" width="14" height="16" fill="#B5644A"/><rect x="630" y="14" width="14" height="14" fill="#B5644A"/>
        <path d="M58 184 L150 92 L650 92 L742 184 Z" fill="url(#hslate)" stroke="#3E4A5A" stroke-width="2" stroke-linejoin="round"/>
        <rect x="146" y="86" width="508" height="8" rx="2" fill="#4A586A"/><path d="M150 92 L58 184 M650 92 L742 184" stroke="#4A586A" stroke-width="4"/>
        <rect x="70" y="182" width="660" height="510" fill="url(#hbrick)"/>
        <rect x="62" y="178" width="676" height="14" fill="#EFE5D2" stroke="#BFAE90" stroke-width="1"/>${dentils}
        <rect x="64" y="342" width="672" height="18" fill="#EFE5D2" stroke="#BFAE90" stroke-width="1"/><rect x="64" y="356" width="672" height="4" fill="#CDBB9C"/>
        <rect x="64" y="497" width="672" height="18" fill="#EFE5D2" stroke="#BFAE90" stroke-width="1"/><rect x="64" y="511" width="672" height="4" fill="#CDBB9C"/>
        <rect x="58" y="672" width="684" height="28" fill="#D8CDBB" stroke="#B4A68D" stroke-width="1"/><path d="M58 686H742" stroke="#C6B9A2"/>
        <rect x="70" y="182" width="660" height="510" fill="url(#hside)"/>
        <path d="M150 92 L58 184 L742 184 L650 92 Z" fill="none" stroke="#3B3029" stroke-width="1.6" stroke-linejoin="round"/><rect x="70" y="182" width="660" height="510" fill="none" stroke="#3B3029" stroke-width="1.6"/>
      </g><g class="smoke"><circle cx="625" cy="14" r="9" fill="#F4F1EA"/><circle cx="625" cy="14" r="9" fill="#F4F1EA"/><circle cx="625" cy="14" r="9" fill="#F4F1EA"/></g>`,
      paint: ivy, birds: 'M170 62q7-6 14 0q7-6 14 0M214 44q5-4 10 0q5-4 10 0', cat: [520, 92, .9],
      front: bush(46, 684, 1.05, false) + bush(760, 680, 1.15, true) + potFlowers(395, 700) + lanternPost(506, 702)
        + `<g transform="translate(440 700)"><path d="M-14 0h28l-3-20h-22Z" fill="#8DB4E4"/><path d="M14 -16q14-2 16-14" fill="none" class="ln"/><path d="M-14 -14l-10-10" fill="none" class="ln"/></g>`
    };
  }
  /* striped shop awning (scalloped edge) */
  const awning = (x0, w, n, yy, c1, edge) => {
    const sw = w / n; let s = '';
    for (let i = 0; i < n; i++) s += `<path d="M${(x0 + i * sw).toFixed(1)} ${yy}h${sw.toFixed(1)}v24q${(-sw / 2).toFixed(1)} 11 ${(-sw).toFixed(1)} 0Z" fill="${i % 2 ? '#FBF8F1' : c1}"/>`;
    return s + `<rect x="${x0 - 5}" y="${yy - 4}" width="${w + 10}" height="6" rx="2" fill="${edge}"/>`;
  };
  const flowerCrate = (x, yy, cols) => `<rect x="${x}" y="${yy}" width="58" height="20" fill="#B07A4F" stroke="#7A5236"/><path d="M${x} ${yy + 10}h58" stroke="#8E6040"/>`
    + cols.map((col, i) => `<ellipse cx="${x + 8 + i * 10.5}" cy="${yy - 2}" rx="6" ry="4" fill="#5C8A4F"/><circle cx="${x + 8 + i * 10.5}" cy="${yy - 7}" r="5" fill="${col}"/><circle cx="${x + 8 + i * 10.5}" cy="${yy - 7}" r="1.8" fill="#F2C46D"/>`).join('');
  /* street lantern + step lights: drawn in daylight too, they only light up at night */
  const lanternPost = (x, yy) => `<g transform="translate(${x} ${yy}) scale(1.7)"><path d="M0 0v-30" stroke="#2E3B36" stroke-width="3"/><path d="M-4 0h8" stroke="#2E3B36" stroke-width="3"/><path d="M-9 -30h18l-3-18h-12Z" fill="#2E3B36"/><rect x="-6" y="-46" width="12" height="14" fill="#F3E9CF"/><path d="M0 -46v14" stroke="#2E3B36" stroke-width="1"/><path d="M-11 -48h22l-11-8Z" fill="#2E3B36"/><circle cy="-57" r="2" fill="#2E3B36"/></g>`;
  const bollard = (x, yy) => `<g transform="translate(${x} ${yy})"><rect x="-6" y="-26" width="12" height="26" rx="2" fill="#3E4A45"/><rect x="-5" y="-28" width="10" height="10" fill="#F3E9CF"/><rect x="-7" y="-31" width="14" height="4" rx="1" fill="#2E3B36"/></g>`;
  const wallLamp = (x, yy) => `<path d="M${x} ${yy}h-8" stroke="#2E3B36" stroke-width="2.5"/><path d="M${x - 14} ${yy - 4}h12l-2 16h-8Z" fill="#2E3B36"/><rect x="${x - 12}" y="${yy - 1}" width="8" height="11" fill="#F3E9CF" class="win-glass win-lit"/>`;
  function extFlat() {
    /* a cosy 3-storey Tbilisi townhouse: tiled roof, peach plaster, café + flower shop downstairs */
    const quoins = (x, right) => Array.from({ length: 11 }, (_, i) => { const w = i % 2 ? 13 : 20; return `<rect x="${right ? x - w : x}" y="${166 + i * 32}" width="${w}" height="16" fill="#FBF1E2" stroke="#E5CBA9" stroke-width=".8"/>`; }).join('');
    const dentils = Array.from({ length: 34 }, (_, i) => `<rect x="${74 + i * 19.4}" y="160" width="9" height="6" fill="#EBD5B6"/>`).join('');
    const band = yy => `<rect x="62" y="${yy}" width="676" height="18" fill="#FBF1E2" stroke="#E0C6A3"/><rect x="62" y="${yy + 14}" width="676" height="4" fill="#E9D0AE"/>`;
    return {
      clip: '<path d="M48 154 L118 68 L682 68 L752 154 Z"/><rect x="56" y="150" width="688" height="550"/><rect x="152" y="22" width="56" height="70"/><rect x="584" y="22" width="56" height="70"/>',
      back: `<g filter="url(#kw-wob-s)">
        <rect x="0" y="700" width="800" height="60" fill="url(#hwalk)"/><path d="M0 700H800" stroke="#B9846C" stroke-width="2"/>
        <rect x="160" y="30" width="40" height="62" fill="url(#hbrick)" stroke="#7A3A28" stroke-width="1.5"/><rect x="154" y="22" width="52" height="11" rx="2" fill="#8E4430"/>
        <rect x="592" y="34" width="40" height="58" fill="url(#hbrick)" stroke="#7A3A28" stroke-width="1.5"/><rect x="586" y="26" width="52" height="11" rx="2" fill="#8E4430"/>
        <path d="M48 154 L118 68 L682 68 L752 154 Z" fill="url(#htiles)" stroke="#8E3F27" stroke-width="2" stroke-linejoin="round"/>
        <path d="M114 68H686" stroke="#9C4A2F" stroke-width="6" stroke-linecap="round"/>
        <path d="M356 154V112a44 44 0 0 1 88 0V154Z" fill="#FBF1E2" stroke="#C9AE8A" stroke-width="1.5"/><path d="M344 112a56 56 0 0 1 112 0" fill="none" stroke="#9C4A2F" stroke-width="7" stroke-linecap="round"/>
        <path d="M368 152V114a32 32 0 0 1 64 0V152Z" fill="#CFE4F2" class="win-glass win-lit"/><path d="M400 82V152M368 124H432" stroke="#FBF1E2" stroke-width="4"/>
        <rect x="70" y="160" width="660" height="540" fill="url(#hpeach)"/>
        <rect x="54" y="148" width="692" height="14" rx="2" fill="#FBF1E2" stroke="#D9BE98"/>${dentils}
        ${quoins(70, false)}${quoins(730, true)}
        ${band(330)}${band(506)}
        <rect x="70" y="524" width="660" height="176" fill="#F0C7A0"/>
        <rect x="104" y="570" width="196" height="104" rx="3" fill="#CFE4F2" stroke="#6B4A33" stroke-width="3" class="win-glass win-lit"/>
        <path d="M202 570v104M104 634h196" stroke="#6B4A33" stroke-width="2"/>
        <rect x="120" y="650" width="28" height="4" fill="#6B4A33"/><path d="M134 654v20" stroke="#6B4A33" stroke-width="2"/><rect x="126" y="640" width="6" height="10" fill="#FBF8F1"/><rect x="136" y="642" width="6" height="8" fill="#E36A52"/>
        <rect x="236" y="650" width="28" height="4" fill="#6B4A33"/><path d="M250 654v20" stroke="#6B4A33" stroke-width="2"/><ellipse cx="250" cy="642" rx="9" ry="7" fill="#5C8A4F"/>
        ${awning(98, 208, 8, 538, '#2E8A5E', '#24704C')}
        <path d="M318 546h18" stroke="#2E3B36" stroke-width="2"/><path d="M322 546v8M332 546v8" stroke="#2E3B36" stroke-width="1.4"/><circle cx="327" cy="568" r="14" fill="#FBF1E2" stroke="#2E8A5E" stroke-width="2.5"/>
        <path d="M320 563h12v7a6 6 0 0 1-12 0Z" fill="#2E8A5E"/><path d="M332 565q5 0 4 5t-4 3" fill="none" stroke="#2E8A5E" stroke-width="1.6"/>
        <path d="M340 700v-10h120v10" fill="#E5DCCB" stroke="#B4A68D"/>
        <path d="M352 690V590a48 48 0 0 1 96 0V690Z" fill="#3F7A5C" stroke="#2C4F40" stroke-width="2.5"/>
        <path d="M362 592a38 38 0 0 1 76 0Z" fill="#CFE4F2" class="win-glass win-lit"/><path d="M400 554v38M372 572l56 0" stroke="#2C4F40" stroke-width="1.6"/>
        <path d="M400 600V690" stroke="#2C4F40" stroke-width="2"/><rect x="362" y="606" width="30" height="34" rx="2" fill="#4A8A69"/><rect x="408" y="606" width="30" height="34" rx="2" fill="#4A8A69"/>
        <rect x="362" y="648" width="30" height="34" rx="2" fill="#4A8A69"/><rect x="408" y="648" width="30" height="34" rx="2" fill="#4A8A69"/><circle cx="392" cy="646" r="3" fill="#F2C46D"/><circle cx="408" cy="646" r="3" fill="#F2C46D"/>
        ${wallLamp(346, 594)}${wallLamp(468, 594)}
        <rect x="470" y="612" width="28" height="20" rx="4" fill="#2F6FB0" stroke="#FBF8F1" stroke-width="1.5"/><text x="484" y="627" font-size="13" font-weight="700" fill="#fff" text-anchor="middle" font-family="sans-serif">7</text>
        <rect x="510" y="570" width="194" height="104" rx="3" fill="#CFE4F2" stroke="#6B4A33" stroke-width="3" class="win-glass win-lit"/>
        <path d="M607 570v104" stroke="#6B4A33" stroke-width="2"/>
        ${[530, 556, 582, 628, 654, 680].map((x, i) => `<ellipse cx="${x}" cy="660" rx="10" ry="8" fill="#5C8A4F"/><circle cx="${x - 3}" cy="654" r="4.5" fill="${['#E36A52', '#F4F1EA', '#F2C46D', '#E36A52', '#B9CDE8', '#F4F1EA'][i]}"/><circle cx="${x + 4}" cy="657" r="4" fill="${['#F2C46D', '#E36A52', '#F4F1EA', '#B9CDE8', '#E36A52', '#F2C46D'][i]}"/>`).join('')}
        ${awning(504, 206, 8, 538, '#5B9BD8', '#3F7DB8')}
        <rect x="70" y="684" width="660" height="16" fill="#D8CDBB" stroke="#B4A68D"/>
        <rect x="70" y="160" width="660" height="540" fill="url(#hside)"/>
        <path d="M118 68 L48 154 L752 154 L682 68 Z" fill="none" stroke="#3B3029" stroke-width="1.6" stroke-linejoin="round"/><rect x="70" y="160" width="660" height="540" fill="none" stroke="#3B3029" stroke-width="1.6"/>
      </g><g class="smoke smoke--flat"><circle cx="618" cy="20" r="9" fill="#F4F1EA"/><circle cx="618" cy="20" r="9" fill="#F4F1EA"/><circle cx="618" cy="20" r="9" fill="#F4F1EA"/></g>`,
      paint: '<path d="M88 690C78 640 100 610 86 560S98 470 90 430" fill="none" class="ln"/>' + [[86, 680], [78, 650], [92, 626], [82, 598], [94, 572], [84, 546], [96, 520], [86, 494], [94, 466], [86, 440]].map(([x, y], i) => `<ellipse cx="${x + (i % 2 ? 7 : -7)}" cy="${y}" rx="8" ry="5" transform="rotate(${i % 2 ? 30 : -30} ${x} ${y})" fill="${['#5F9468', '#6E9F6E', '#4F8460'][i % 3]}"/>`).join(''),
      birds: 'M640 20q7-6 14 0q7-6 14 0M690 6q5-4 10 0q5-4 10 0M30 60q6-5 12 0q6-5 12 0', cat: [520, 68, .85],
      front: tree(30, 704, .95) + bush(772, 690, 1, true) + flowerCrate(146, 680, ['#E36A52', '#F4F1EA', '#F2C46D', '#E36A52', '#B9CDE8']) + flowerCrate(560, 680, ['#F2C46D', '#E36A52', '#F4F1EA', '#E36A52', '#F2C46D']) + potFlowers(318, 702) + potFlowers(482, 702)
    };
  }
  function extOffice() {
    /* a bright modern office: white frame, green trim, roof garden with a pergola and string lights */
    const planter = (x, s = 1) => `<g transform="translate(${x} 118) scale(${s})"><rect x="0" y="4" width="46" height="16" rx="2" fill="#B07A4F" stroke="#7A5236"/><ellipse cx="23" cy="-4" rx="24" ry="15" fill="#5C8A4F"/><ellipse cx="11" cy="2" rx="12" ry="9" fill="#6E9B5E"/><circle cx="30" cy="-8" r="3.2" fill="#E36A52"/><circle cx="16" cy="-10" r="2.6" fill="#F4F1EA"/></g>`;
    const bulbs = Array.from({ length: 15 }, (_, i) => { const x = 130 + i * 38, yy = 96 + Math.sin(i * 1.1) * 3 + (i % 2 ? 6 : 2); return `<circle cx="${x}" cy="${yy.toFixed(1)}" r="3.6" fill="#FFE7B0" class="win-glass win-lit"/>`; }).join('');
    const pil = x => `<rect x="${x}" y="152" width="16" height="508" fill="#FBF8F1"/><rect x="${x + 11}" y="152" width="5" height="508" fill="#E6E0D4"/>`;
    const band = yy => `<rect x="70" y="${yy}" width="660" height="18" fill="#FBF8F1"/><rect x="70" y="${yy + 12}" width="660" height="3" fill="#2E8A5E"/>`;
    return {
      clip: '<rect x="58" y="128" width="684" height="572"/>',
      back: `<g filter="url(#kw-wob-s)">
        <rect x="0" y="700" width="800" height="60" fill="url(#hwalk)"/><path d="M0 700H800" stroke="#B9846C" stroke-width="2"/>
        <path d="M120 136V78M300 136V78" stroke="#8A5A3B" stroke-width="5"/>${awning(112, 196, 7, 66, '#2E8A5E', '#24704C')}
        <rect x="150" y="118" width="40" height="5" fill="#8A5A3B"/><path d="M158 123v13M182 123v13" stroke="#8A5A3B" stroke-width="2.5"/><rect x="214" y="118" width="40" height="5" fill="#8A5A3B"/><path d="M222 123v13M246 123v13" stroke="#8A5A3B" stroke-width="2.5"/>
        <circle cx="170" cy="112" r="5" fill="#F2C46D"/><circle cx="234" cy="112" r="4" fill="#E36A52"/>
        ${planter(330)}${planter(386, .9)}${planter(438)}
        <path d="M120 96Q300 112 490 98T690 100" fill="none" stroke="#3B3029" stroke-width="1"/>${bulbs}
        <path d="M512 136l16-36h150l-14 36Z" fill="#6FA4D8" stroke="#3F6E9E"/><path d="M548 136l12-36M584 136l12-36M620 136l12-36M520 118h152" stroke="#D5E6F6" stroke-width="1.2"/>
        <path d="M600 136v-6M650 136v-6" stroke="#3F6E9E" stroke-width="2"/>
        <rect x="62" y="130" width="676" height="10" fill="#E6E0D4"/>
        <rect x="70" y="150" width="660" height="510" fill="url(#hstone)"/>
        <rect x="56" y="136" width="688" height="20" rx="2" fill="#FBF8F1" stroke="#D6CFC2"/><rect x="56" y="152" width="688" height="4" fill="#2E8A5E"/>
        ${pil(76)}${pil(302)}${pil(488)}${pil(712)}
        ${band(308)}${band(466)}
        <rect x="62" y="660" width="676" height="40" fill="#EDE8DE" stroke="#C9C2B4"/>
        <path d="M330 700v-10h140v10M342 690v-10h116v10" fill="#F7F4EE" stroke="#BDB6A8"/>
        <rect x="96" y="670" width="128" height="22" rx="2" fill="#B07A4F" stroke="#7A5236"/><rect x="576" y="670" width="128" height="22" rx="2" fill="#B07A4F" stroke="#7A5236"/>
        <rect x="70" y="150" width="660" height="510" fill="url(#hside)"/>
        <rect x="70" y="150" width="660" height="510" fill="none" stroke="#3B3029" stroke-width="1.6"/>
      </g>`,
      paint: [104, 132, 160, 188, 584, 612, 640, 668].map((x, i) => `<ellipse cx="${x + 10}" cy="666" rx="18" ry="12" fill="${['#5C8A4F', '#6E9B5E', '#4F7C45'][i % 3]}"/>`).join('') + '<circle cx="130" cy="660" r="3.5" fill="#E36A52"/><circle cx="170" cy="662" r="3.5" fill="#F2C46D"/><circle cx="620" cy="658" r="3.5" fill="#F4F1EA"/><circle cx="660" cy="662" r="3.5" fill="#E36A52"/>',
      birds: 'M40 60q7-6 14 0q7-6 14 0M80 40q5-4 10 0q5-4 10 0M740 70q6-5 12 0q6-5 12 0', cat: [470, 128, .8],
      front: bush(40, 690, .95, false) + tree(770, 704, .9) + bollard(344, 692) + bollard(456, 692)
    };
  }
  const EXT = { house: extHouse, flat: extFlat, office: extOffice };
  /* night lights: warm windows, lamps and string lights that switch on one after another in dark mode, plus fireflies */
  const NL = {
    flat: () => [
      ['path', 'M368 152V114a32 32 0 0 1 64 0V152Z', 400, 128, 70, 0],
      ['rect', [109, 575, 186, 94], 202, 622, 150, 1], ['rect', [515, 575, 184, 94], 607, 622, 150, 2],
      ['path', 'M362 592a38 38 0 0 1 76 0Z', 400, 580, 70, 3],
      ['rect', [335, 594, 6, 9], 338, 600, 40, 4], ['rect', [457, 594, 6, 9], 460, 600, 40, 4]
    ],
    office: () => Array.from({ length: 15 }, (_, i) => { const x = 130 + i * 38, yy = 96 + Math.sin(i * 1.1) * 3 + (i % 2 ? 6 : 2); return ['circle', [x, +yy.toFixed(1), 3.8], x, yy, 18, i * .25]; })
      .concat([['rect', [339, 664, 10, 10], 344, 668, 44, 4], ['rect', [451, 664, 10, 10], 456, 668, 44, 5]]),
    house: () => [['lantern', null, 506, 632, 70, 0]]
  };
  function nightLayer(key) {
    const L = (NL[key] || (() => []))();
    const glow = L.map(([, , cx, cy, r, d]) => `<ellipse class="nl__halo" style="--d:${(d * .12).toFixed(2)}s" cx="${cx}" cy="${cy}" rx="${r}" ry="${(r * .8).toFixed(0)}" fill="url(#nlg-${key})"/>`).join('');
    const lit = L.map(([t, g, , , , d]) => {
      const st = `style="--d:${(d * .12).toFixed(2)}s"`;
      if (t === 'path') return `<path class="nl__lit" ${st} d="${g}"/>`;
      if (t === 'rect') return `<rect class="nl__lit" ${st} x="${g[0]}" y="${g[1]}" width="${g[2]}" height="${g[3]}"/>`;
      if (t === 'circle') return `<circle class="nl__lit nl__bulb" ${st} cx="${g[0]}" cy="${g[1]}" r="${g[2]}"/>`;
      return '';
    }).join('');
    const lantern = key === 'house' ? `<rect class="nl__lit" style="--d:0s" x="496" y="624" width="20" height="24"/>` : '';
    const flies = [[30, 640], [92, 610], [150, 670], [690, 640], [760, 612], [720, 676], [250, 690], [560, 690]]
      .map(([x, y], i) => `<circle class="nl__fly" style="--d:${(i * .37).toFixed(2)}s;--fx:${i % 2 ? 14 : -12}px;--fy:${-10 - (i % 3) * 6}px" cx="${x}" cy="${y}" r="2.6"/>`).join('');
    return `<g class="nl" aria-hidden="true"><defs><radialGradient id="nlg-${key}"><stop offset="0" stop-color="#FFD98A" stop-opacity=".75"/><stop offset=".45" stop-color="#FFC56A" stop-opacity=".28"/><stop offset="1" stop-color="#FFC56A" stop-opacity="0"/></radialGradient></defs>${glow}${lit}${lantern}${flies}</g>`;
  }
  function bldSVG(key) {
    const B = BLD[key], ROOMS = B.rooms, X = EXT[key](), ART = window.KR_ART;
    const sp = (x, y, s, fill, d) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="sparkle" style="animation-delay:${d}s" fill="${fill}" d="${SPARK}"/></g>`;
    const painted = (body, o) => ART ? ART.paint('', body, '', Object.assign({ wob: 'kw-wob-s', line: 'kw-line-s', dx: 1.2, dy: 1 }, o || {})) : body;
    const rooms = Object.keys(ROOMS).map(k => {
      const R = ROOMS[k], f = furn(R, k, key !== 'house');
      return `<svg class="hroom hroom--${R.type}" viewBox="${R.x} ${R.y} ${R.w} ${R.h}" preserveAspectRatio="none" style="left:${(R.x / 8).toFixed(3)}%;top:${(R.y / 7.6).toFixed(3)}%;width:${(R.w / 8).toFixed(3)}%;height:${(R.h / 7.6).toFixed(3)}%" aria-hidden="true" focusable="false"><g class="rm${R.on ? ' on' : ''}" data-rm="${k}">
        <rect class="paper" x="${R.x}" y="${R.y}" width="${R.w}" height="${R.h}"/>
        <g class="sk" filter="url(#hpencil)">${f}</g>
        <g class="col"><g class="wash" filter="url(#kw-wob-s)"><g transform="translate(1.3 1)">${f}</g></g><g class="inkfill" filter="url(#kw-line-s)">${f}</g>
          <rect class="glow" x="${R.x}" y="${R.y}" width="${R.w}" height="${R.h}" fill="url(#hglow)" stroke="none"/></g>
        ${sp(R.x + R.w * .25 - 12, R.y + R.h * .3 - 12, .9, '#fff', 0)}${sp(R.x + R.w * .68 - 9, R.y + R.h * .22 - 9, .7, '#F4C25B', .15)}${sp(R.x + R.w * .5 - 7, R.y + R.h * .62 - 7, .55, '#5DD4A0', .3)}</g></svg>`;
    }).join('');
    const btn = k => { const R = ROOMS[k], bx = R.kind === 'lawn' ? R.x + 12 : R.x + 7, by = R.kind === 'lawn' ? R.y + 13 : R.y + 7; return `<button type="button" class="hbtn${R.kind === 'lawn' ? ' hbtn--lawn' : ''}" data-hb="${k}" style="left:${(bx / 8).toFixed(2)}%;top:${(by / 7.6).toFixed(2)}%"><span class="plus">${ICON.plus}</span><span class="tick">${ICON.check}</span><span class="lbl"></span></button>`; };
    return `<div class="bld bld--${key}" data-bld="${key}"><svg viewBox="0 0 800 760" aria-hidden="true" focusable="false"><defs><clipPath id="hclip-${key}">${X.clip}</clipPath></defs>
      <g class="ext">${X.back}${X.paint ? painted(X.paint) : ''}${birds(X.birds)}
      ${ART ? `<g transform="translate(${X.cat[0]} ${X.cat[1]})">${painted(ART.catSit(0, 0, X.cat[2], '#3F3A38'))}</g>` : ''}</g>
    </svg><div class="house__rooms">${rooms}</div><svg viewBox="0 0 800 760" aria-hidden="true" focusable="false" class="house__front" style="pointer-events:none">
      <path d="${Object.values(ROOMS).filter(R => R.kind !== 'lawn').map(R => `M${R.x} ${R.y}H${R.x + R.w}V${R.y + R.h}H${R.x}Z`).join('')}" fill="none" stroke="#6E3A2A" stroke-width="3" filter="url(#kw-line-s)"/>
      ${ART ? `<rect width="800" height="760" fill="url(#kw-paper)" clip-path="url(#hclip-${key})" pointer-events="none"/>` : ''}
      <g class="ext">${painted(X.front)}</g>${nightLayer(key)}
    </svg>${Object.keys(ROOMS).map(btn).join('')}</div>`;
  }
  function skySVG() {
    const cloud = (x, y, s, o) => `<g class="cloud-g" style="opacity:${o}"><g transform="translate(${x} ${y}) scale(${s})" filter="url(#sky-soft)"><ellipse cx="0" cy="0" rx="90" ry="34" fill="#fff"/><ellipse cx="-50" cy="10" rx="60" ry="26" fill="#FBFCFD"/><ellipse cx="46" cy="6" rx="70" ry="30" fill="#F6F9FC"/><ellipse cx="10" cy="-22" rx="52" ry="30" fill="#fff"/><ellipse cx="0" cy="20" rx="110" ry="16" fill="#E8EFF6"/></g></g>`;
    const rays = Array.from({ length: 18 }, (_, i) => { const a = i * 20; return `<path d="M0 -92 L14 -300 L-14 -300Z" transform="rotate(${a})" fill="#FFE7A6" opacity="${i % 2 ? .35 : .55}"/>`; }).join('');
    const stars = Array.from({ length: 60 }, (_, i) => { let s = i * 9301 + 49297; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280); return `<circle cx="${(rnd() * 1440).toFixed(0)}" cy="${(rnd() * 520).toFixed(0)}" r="${(0.6 + rnd() * 1.4).toFixed(1)}" fill="#fff" opacity="${(0.4 + rnd() * .6).toFixed(2)}"/>`; }).join('');
    return `<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs><filter id="sky-soft" x="-30%" y="-60%" width="160%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="3" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="26"/><feGaussianBlur stdDeviation="3"/></filter>
        <filter id="sky-paint" x="-50%" y="-50%" width="200%" height="200%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="14"/><feGaussianBlur stdDeviation="1.5"/></filter>
        <radialGradient id="sun-glow"><stop offset="0" stop-color="#FFF4CF"/><stop offset=".35" stop-color="#FFE7A0" stop-opacity=".9"/><stop offset="1" stop-color="#FFE7A0" stop-opacity="0"/></radialGradient>
        <filter id="sky-grain"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .4 0 0 0 0 .45 0 0 0 0 .5 0 0 0 .1 0"/></filter></defs>
      <g class="sky-day">
        <g transform="translate(300 220)"><g class="sun-rays">${rays}</g><g filter="url(#sky-paint)"><circle r="250" fill="url(#sun-glow)"/><circle r="84" fill="#FFE9A6"/><circle r="70" fill="#FFF1C4"/></g></g>
        ${cloud(640, 120, 1.1, .95)}${cloud(1120, 70, .8, .85)}${cloud(120, 560, 1.3, .8)}${cloud(1340, 300, .9, .7)}
        <path d="M600 210 q8 -7 16 0 q8 -7 16 0 M640 232 q6 -5 12 0 q6 -5 12 0 M582 240 q5 -4 10 0 q5 -4 10 0" stroke="#5A6A7C" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/>
      </g>
      <g class="sky-night">${stars}</g>
      <rect width="1440" height="900" filter="url(#sky-grain)"/>
    </svg>`;
  }
  function house(sec) {
    const host = $('[data-house]', sec), form = $('[data-quote]', sec);
    if (!host || !form) return;
    const sky = $('.hero__sky', sec); if (sky) sky.innerHTML = skySVG();
    host.insertAdjacentHTML('afterbegin', bldDefs());
    host.insertAdjacentHTML('beforeend', `<div class="house__moon" aria-hidden="true"><svg viewBox="-100 -100 200 200"><defs><radialGradient id="moon-glow"><stop offset="0" stop-color="#FFF4CF" stop-opacity=".5"/><stop offset="1" stop-color="#FFF4CF" stop-opacity="0"/></radialGradient><mask id="moon-cut"><rect x="-100" y="-100" width="200" height="200" fill="#fff"/><circle cx="20" cy="-12" r="40" fill="#000"/></mask></defs><circle r="98" fill="url(#moon-glow)"/><g mask="url(#moon-cut)"><circle r="44" fill="#F4F1E4"/><circle cx="-14" cy="12" r="6" fill="#E4DFCB"/><circle cx="-24" cy="-8" r="4" fill="#E4DFCB"/></g></svg></div>`);
    if (window.KR_ART) host.insertAdjacentHTML('beforeend', `<div class="house__hint" aria-hidden="true"><span data-i18n="h.hint"></span>${KR_ART.get('hint')}</div>`);
    host.insertAdjacentHTML('beforeend', `<div class="house__bar"><div class="dn" role="group" data-i18n-attr="aria-label:h.aria"><button type="button" data-dn="day" aria-pressed="true" data-i18n-attr="aria-label:h.day">${ICON.sun}</button><button type="button" data-dn="night" aria-pressed="false" data-i18n-attr="aria-label:h.night">${ICON.moon}</button></div><span class="house__sum" aria-live="polite"></span></div>`);
    /* quote card: place tabs, service chips and an area stepper are built here */
    const PIC = {
      flat: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="1"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M11 21v-3h2v3"/></svg>',
      house: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/><path d="M16 6V3.5h2V8"/></svg>',
      office: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18M5 21V8h14v13"/><path d="M5 8l7-4 7 4"/><path d="M8 11h2M14 11h2M8 15h2M14 15h2M11 21v-3h2v3"/></svg>'
    };
    const svcBox = $('.q-svc', form);
    svcBox.insertAdjacentHTML('beforebegin', `<fieldset class="q-place"><legend class="sr" data-i18n="h.bldAria"></legend>${BLD_KEYS.map(k => `<label><input type="radio" name="q-place" value="${k}"${k === 'house' ? ' checked' : ''}><span>${PIC[k]}<b data-i18n="h.bld.${k}"></b></span></label>`).join('')}</fieldset>`);
    const areaLbl = $('[data-q-area]', form).closest('.q-field');
    areaLbl.outerHTML = `<div class="q-field"><span id="qa-l" data-i18n="q.area"></span><div class="q-step q-step--area" role="group" aria-labelledby="qa-l"><button type="button" data-qa="-1" data-i18n-attr="aria-label:a11y.minus">−</button><input class="q-area" type="number" inputmode="numeric" min="10" max="2000" step="5" data-q-area aria-labelledby="qa-l"><button type="button" data-qa="1" data-i18n-attr="aria-label:a11y.plus">+</button></div></div>`;
    const area = $('[data-q-area]', form);
    const ON = {}; BLD_KEYS.forEach(k => { ON[k] = new Set(Object.keys(BLD[k].rooms).filter(r => BLD[k].rooms[r].on)); });
    let b = 'house';
    try { const sv = sessionStorage.getItem('kr-bld'); if (BLD[sv]) b = sv; } catch (e) { /* private mode */ }
    const s = { service: BLD[b].svc, m2: 0, manual: false };
    const rooms = () => BLD[b].rooms, on = () => ON[b];
    const beds = () => BLD[b].beds.filter(k => on().has(k)).length;
    const baths = () => BLD[b].baths.filter(k => on().has(k)).length;
    const nRooms = () => Object.keys(rooms()).filter(k => on().has(k) && (rooms()[k].kind === 'bed' || rooms()[k].kind === 'room')).length;
    const lawn = () => { const g = Object.keys(rooms()).find(k => rooms()[k].kind === 'lawn' && on().has(k)); return g ? rooms()[g].lawn : 0; };
    const balc = () => Object.keys(rooms()).some(k => rooms()[k].kind === 'balcony' && on().has(k)) ? 1 : 0;
    const autoM2 = () => Math.max(10, Object.keys(rooms()).reduce((m, k) => m + (on().has(k) ? rooms()[k].m2 : 0), 0));
    s.m2 = autoM2();
    const est = () => KR.estimate({ service: s.service, qty: s.m2, balconies: balc(), lawn: lawn() });
    const svcList = () => [BLD[b].svc, 'renovation', 'event'];
    const renderSvc = () => {
      svcBox.innerHTML = `<legend class="sr" data-i18n="q.service">${esc(t('q.service'))}</legend>` + svcList().map((k, i) => `<label><input type="radio" name="q-svc" value="${k}"${k === s.service ? ' checked' : ''}><span>${esc(i === 0 ? t('h.svc.' + b) : t('svc.' + k + '.name'))}</span></label>`).join('');
    };
    function mount(animate) {
      const old = $('.bld', host), html = bldSVG(b);
      host.dataset.b = b;
      if (old && animate && !REDUCE) {
        old.classList.add('is-leaving'); old.removeAttribute('data-bld');
        host.insertAdjacentHTML('afterbegin', html.replace('class="bld ', 'class="bld is-entering '));
        const nw = $('.bld.is-entering', host); void nw.offsetWidth; nw.classList.remove('is-entering');
        $$('.rm.on', nw).forEach((g, i) => { g.classList.add('pop'); setTimeout(() => g.classList.remove('pop'), 1500 + i * 60); });
        setTimeout(() => old.remove(), 700);
      } else { if (old) old.remove(); host.insertAdjacentHTML('afterbegin', html); }
      const defs = $('.house__defs', host); if (defs) host.prepend(defs);
    }
    function paint(changed) {
      const cur = $('.bld[data-bld]', host) || host;
      $$('.rm', cur).forEach(g => {
        const k = g.dataset.rm, isOn = on().has(k);
        g.classList.toggle('on', isOn);
        if (changed === k && !REDUCE) {
          const cls = isOn ? 'pop' : 'drawing';
          g.classList.remove('pop', 'drawing'); void g.getBoundingClientRect(); g.classList.add(cls);
          clearTimeout(g._t); g._t = setTimeout(() => g.classList.remove(cls), 1500);
        }
      });
      $$('[data-hb]', cur).forEach(bt => {
        const k = bt.dataset.hb, isOn = on().has(k), name = t(rooms()[k].name);
        bt.classList.toggle('is-on', isOn); bt.setAttribute('aria-pressed', String(isOn));
        $('.lbl', bt).textContent = name;
        bt.setAttribute('aria-label', (isOn ? t('h.remove') : t('h.add')) + ': ' + name);
      });
      const total = est().total, off = b === 'office';
      $$('[data-place-lbl]', form).forEach(el => { el.textContent = t(el.dataset.placeLbl + (off ? '.office' : '')); });
      $('h2', form).innerHTML = t('q.title.' + b);
      $('[data-q-out="beds"]', form).textContent = beds();
      $('[data-q-out="baths"]', form).textContent = baths();
      $$('[data-q]', form).forEach(bt => { const k = bt.dataset.q, d = +bt.dataset.d, v = k === 'beds' ? beds() : baths(); bt.disabled = d < 0 ? (v <= 0 || on().size <= 1) : v >= (k === 'beds' ? BLD[b].beds.length : BLD[b].baths.length); });
      if (document.activeElement !== area) area.value = s.m2;
      $$('[data-qa]', form).forEach(bt => { bt.disabled = +bt.dataset.qa < 0 ? s.m2 <= 10 : s.m2 >= 2000; });
      countTo($('[data-q-total]', form), total);
      $('[data-q-btn]', form).textContent = t('q.btn', { p: fmt(total) });
      $('[data-q-book]', form).href = 'booking.html?' + stateToQuery({ service: s.service, qty: s.m2, balconies: balc(), lawn: lawn(), rooms: Math.max(1, nRooms()), baths: Math.max(1, baths()), property: b });
      $('.house__sum', host).innerHTML = esc(t(off ? 'h.sum.office' : 'h.sum', { b: beds(), w: baths(), m: s.m2, p: fmt(total) }));
    }
    function toggle(k) {
      if (!k || !rooms()[k]) return;
      const S = on();
      if (S.has(k)) { if (S.size <= 1) { toast(t('h.min')); const g = $(`.bld[data-bld] .rm[data-rm="${k}"]`, host); if (g && !REDUCE) { g.classList.remove('nope'); void g.getBoundingClientRect(); g.classList.add('nope'); } return; } S.delete(k); } else S.add(k);
      if (!s.manual || rooms()[k].kind !== 'lawn') { s.m2 = autoM2(); s.manual = false; }
      paint(k);
    }
    function setPlace(nb) {
      if (!BLD[nb] || nb === b) return;
      const wasMain = s.service === BLD[b].svc;
      b = nb; try { sessionStorage.setItem('kr-bld', b); } catch (e) { /* ignore */ }
      if (wasMain || svcList().indexOf(s.service) < 0) s.service = BLD[b].svc;
      s.m2 = autoM2(); s.manual = false;
      mount(true); renderSvc(); paint();
    }
    host.addEventListener('click', e => {
      const bt = e.target.closest('[data-hb]'); if (bt) { toggle(bt.dataset.hb); return; }
      const dn = e.target.closest('[data-dn]');
      if (dn) { const night = dn.dataset.dn === 'night'; sec.classList.toggle('is-night', night); document.documentElement.classList.toggle('hero-night', night); $$('[data-dn]', host).forEach(x => x.setAttribute('aria-pressed', String(x === dn))); return; }
      const g = e.target.closest('.bld[data-bld] .rm'); if (g) toggle(g.dataset.rm);
    });
    /* dark theme = the drawing's night scene (the sun / moon buttons still work on their own) */
    const themeNight = () => { const b2 = $(`[data-dn="${root.getAttribute('data-theme') === 'dark' ? 'night' : 'day'}"]`, host); if (b2 && b2.getAttribute('aria-pressed') !== 'true') b2.click(); };
    themeNight(); document.addEventListener('kr:theme', themeNight);
    form.addEventListener('click', e => {
      const qa = e.target.closest('[data-qa]');
      if (qa) { const v = Math.round((s.m2 + 5 * +qa.dataset.qa) / 5) * 5; s.m2 = Math.min(2000, Math.max(10, v)); s.manual = true; area.value = s.m2; paint(); return; }
      const bt = e.target.closest('[data-q]'); if (!bt) return;
      const order = bt.dataset.q === 'beds' ? BLD[b].beds : BLD[b].baths;
      if (+bt.dataset.d > 0) { const k = order.find(x => !on().has(x)); if (k) toggle(k); }
      else { const k = order.slice().reverse().find(x => on().has(x)); if (k) toggle(k); }
    });
    form.addEventListener('change', e => {
      if (e.target.name === 'q-svc') { s.service = e.target.value; paint(); }
      if (e.target.name === 'q-place') setPlace(e.target.value);
    });
    area.addEventListener('input', () => { const v = parseInt(area.value, 10); if (v >= 10 && v <= 2000) { s.m2 = v; s.manual = true; paint(); } });
    area.addEventListener('blur', () => { area.value = s.m2; });
    area.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); area.blur(); } });
    form.addEventListener('submit', e => { e.preventDefault(); $('[data-q-book]', form).click(); });
    $$('[name="q-place"]', form).forEach(x => { x.checked = x.value === b; });
    ['beds', 'baths'].forEach(k => { const sp = $(k === 'beds' ? '#qb-l' : '#qw-l', form); if (sp) { sp.removeAttribute('data-i18n'); sp.dataset.placeLbl = 'q.' + k; } });
    const h2 = $('h2', form); if (h2) h2.removeAttribute('data-i18n');
    mount(false); renderSvc(); paint();
    onLang(() => { renderSvc(); paint(); });
  }

  /* services grid */
  function svcGrid(el) {
    el.innerHTML = Object.keys(KR.services).map((k, i) => {
      const feat = k === 'renovation';
      return `<a class="svc-card${feat ? ' svc-card--feat' : ''}" href="services.html#${k}" data-rv style="--d:${(i % 3) * 90}ms"><div class="svc-card__art" data-art="svc-${k}"></div>
        ${feat ? `<span class="badge">${ICON.check}<span data-i18n="services.featured"></span></span>` : ''}
        <span class="svc-card__label">0${i + 1} —</span>
        <h3 data-i18n="svc.${k}.name"></h3><span class="svc-card__price" data-rate="${k}"></span>
        <p data-i18n="svc.${k}.short"></p>
        <ul data-inc="${k}"></ul>
        <span class="svc-card__go"><span data-i18n="svc.explore"></span>${ICON.arrow}</span></a>`;
    }).join('');
    /* phones: swipe row + position dots */
    const n = Object.keys(KR.services).length;
    el.insertAdjacentHTML('afterend', `<div class="svc-swipe" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i${i ? '' : ' class="is-on"'}></i>`).join('')}</div>`);
    const dots = $$('i', el.nextElementSibling);
    let swRaf = 0, swK = 0;
    el.addEventListener('scroll', () => { if (swRaf) return; swRaf = requestAnimationFrame(() => { swRaf = 0; const w = el.firstElementChild ? el.firstElementChild.offsetWidth + 14 : 1, k = Math.min(n - 1, Math.round(el.scrollLeft / w)); if (k !== swK) { swK = k; dots.forEach((d, j) => d.classList.toggle('is-on', j === k)); } }); }, { passive: true });
    const render = () => $$('[data-inc]', el).forEach(u => { const arr = t('svc.' + u.dataset.inc + '.inc'); u.innerHTML = (Array.isArray(arr) ? arr.slice(0, 3) : []).map(x => `<li>${ICON.check}<span>${esc(x)}</span></li>`).join(''); });
    render(); onLang(render);
  }
  const DISTRICTS = ['vake', 'saburtalo', 'vera', 'mtatsminda', 'didube', 'dighomi', 'nadzaladevi', 'gldani', 'isani', 'samgori', 'krtsanisi', 'chughureti'];
  function districts(el) {
    const out = KR.areas.filter(a => a !== 'tbilisi');
    const render = () => {
      el.innerHTML = DISTRICTS.map(a => `<li>${ICON.pin}<span>${esc(t('place.' + a))}</span><small>${esc(t('place.tbilisi'))}</small></li>`).join('')
        + out.map(a => `<li class="out">${ICON.pin}<span>${esc(t('place.' + a))}</span><small>${esc(t('area.out'))}</small></li>`).join('');
    };
    render(); onLang(render);
  }
  /* room explorer: tabs, hotspots, detail card */
  const ROOMS = {
    kitchen: { spots: [[50, 27], [50, 72], [17, 72]], art: `
      <rect x="60" y="56" width="160" height="96" rx="6" class="f2"/><path d="M140 56v96"/><rect x="380" y="56" width="160" height="96" rx="6" class="f2"/><path d="M460 56v96"/>
      <path d="M262 56h76v38l44 50H218l44-50Z" class="f1"/><path d="M232 132h136"/>
      <rect x="40" y="218" width="520" height="14" rx="3" class="fi"/>
      <rect x="60" y="232" width="480" height="108" class="f2"/><path d="M180 232v108M420 232v108M120 270v20M480 270v20"/>
      <rect x="244" y="246" width="112" height="82" rx="6" class="f1"/><rect x="258" y="262" width="84" height="44" rx="4" class="fg"/>
      <ellipse cx="272" cy="214" rx="22" ry="4" class="fi"/><ellipse cx="328" cy="214" rx="22" ry="4" class="fi"/>
      <path d="M476 218v-30c0-10 14-10 14 0" /><rect x="96" y="196" width="40" height="22" rx="4" class="f3"/>` },
    bath: { spots: [[22, 30], [78, 42], [42, 76]], art: `
      <path d="M40 40h320v300H40z" class="f1"/><path d="M40 80h320M40 120h320M40 160h320M40 200h320M40 240h320M40 280h320M80 40v300M120 40v300M160 40v300M200 40v300M240 40v300M280 40v300M320 40v300" class="thin"/>
      <rect x="396" y="40" width="168" height="300" rx="4" class="fg"/><path d="M480 40v300"/><path d="M430 60v30c0 10 10 14 18 14" /><circle cx="448" cy="112" r="12" class="f3"/>
      <rect x="208" y="226" width="64" height="44" rx="6" class="f2"/><path d="M190 270h100c0 34-20 52-44 56l-4 14h-12l-4-14c-24-4-36-22-36-56Z" class="f2"/>
      <path d="M90 214h70l-8 22H98Z" class="f3"/><path d="M125 200v14M118 200h14"/>` },
    living: { spots: [[12, 85], [76, 50], [50, 82]], art: `
      <rect x="0" y="332" width="600" height="10" class="f3"/>
      <rect x="196" y="76" width="128" height="88" rx="4" class="f2"/><path d="M210 150l32-36 24 22 18-14 26 28" class="thin"/>
      <rect x="140" y="186" width="320" height="56" rx="18" class="f1"/><rect x="128" y="226" width="344" height="72" rx="16" class="f2"/><path d="M300 236v54"/>
      <path d="M156 298v22M444 298v22"/>
      <rect x="478" y="96" width="84" height="236" rx="3" class="f1"/><circle cx="494" cy="220" r="5" class="fi"/>
      <rect x="448" y="186" width="16" height="24" rx="3" class="f3"/>
      <path d="M70 332v-64M54 268h32l-6-44H60Z" class="f3"/>` },
    windows: { spots: [[37, 30], [62, 71], [24, 81]], art: `
      <rect x="150" y="36" width="300" height="250" rx="4" class="f2"/><rect x="166" y="52" width="130" height="218" class="fg"/><rect x="304" y="52" width="130" height="218" class="fg"/>
      <path d="M186 120l40-40M190 160l70-70M330 130l40-40" class="glint"/>
      <rect x="150" y="270" width="300" height="16" class="f3"/><path d="M166 278h268" class="thin"/>
      <rect x="126" y="296" width="348" height="18" rx="3" class="f1"/>
      <path d="M380 296c0-26 8-40 20-40s20 14 20 40" class="f3"/><path d="M400 256c-4-20-14-28-24-30 4 14 12 24 24 30Z" class="f2"/>` }
  };
  const roomSVG = r => window.KR_ART ? KR_ART.get('ex-' + r) : '';
  function explorer(el) {
    const keys = Object.keys(ROOMS);
    let room = keys[0], idx = 0;
    el.innerHTML = `<div class="explorer__tabs" role="tablist">${keys.map((k, i) => `<button type="button" role="tab" data-room="${k}" aria-selected="${i === 0}"><small>0${i + 1}</small><span data-i18n="ex.${k}"></span></button>`).join('')}</div>
      <div class="explorer__stage" role="tabpanel"></div>
      <div class="explorer__card" aria-live="polite"><span class="explorer__count"></span><div class="anim" data-ex-body><h3></h3><p></p></div>
        <div class="explorer__nav"><button class="icon-btn" type="button" data-ex="-1" data-i18n-attr="aria-label:a11y.prev">${ICON.left}</button><button class="icon-btn" type="button" data-ex="1" data-i18n-attr="aria-label:a11y.next">${ICON.arrow}</button></div></div>`;
    const stage = $('.explorer__stage', el), body = $('[data-ex-body]', el), count = $('.explorer__count', el);
    function drawStage() {
      stage.innerHTML = roomSVG(room) + ROOMS[room].spots.map((p, i) => `<button class="spot" type="button" data-spot="${i}" style="left:${p[0]}%;top:${p[1]}%" aria-pressed="${i === idx}" aria-label="${esc(t('ex.' + room + '.' + (i + 1) + '.t'))}"><span>${i + 1}</span></button>`).join('');
    }
    function card(anim) {
      $('h3', body).textContent = t('ex.' + room + '.' + (idx + 1) + '.t');
      $('p', body).textContent = t('ex.' + room + '.' + (idx + 1) + '.d');
      count.textContent = t('ex.' + room) + ' · ' + t('ex.of', { n: idx + 1, t: ROOMS[room].spots.length });
      $$('.spot', stage).forEach(s => s.setAttribute('aria-pressed', String(+s.dataset.spot === idx)));
      if (anim && !REDUCE) { body.classList.remove('anim'); void body.offsetWidth; body.classList.add('anim'); }
    }
    function go(r, i) {
      const swap = r !== room;
      room = r; idx = i;
      $$('[data-room]', el).forEach(b => b.setAttribute('aria-selected', String(b.dataset.room === room)));
      if (swap && !REDUCE) { stage.classList.add('is-swap'); setTimeout(() => { drawStage(); requestAnimationFrame(() => stage.classList.remove('is-swap')); }, 280); }
      else if (swap) drawStage();
      card(true);
    }
    el.addEventListener('click', e => {
      const tab = e.target.closest('[data-room]'); if (tab) { if (tab.dataset.room !== room) go(tab.dataset.room, 0); return; }
      const sp = e.target.closest('[data-spot]'); if (sp) { go(room, +sp.dataset.spot); return; }
      const nav = e.target.closest('[data-ex]'); if (!nav) return;
      let r = keys.indexOf(room), i = idx + +nav.dataset.ex;
      if (i >= ROOMS[room].spots.length) { r = (r + 1) % keys.length; i = 0; }
      else if (i < 0) { r = (r - 1 + keys.length) % keys.length; i = ROOMS[keys[r]].spots.length - 1; }
      go(keys[r], i);
    });
    $('.explorer__tabs', el).addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const n = (keys.indexOf(room) + (e.key === 'ArrowRight' ? 1 : -1) + keys.length) % keys.length;
      go(keys[n], 0); $(`[data-room="${keys[n]}"]`, el).focus();
    });
    drawStage(); card(false);
    onLang(() => { drawStage(); card(false); });
  }

  /* rotating guarantee seal */
  let scrollVel = 0;
  function seal(el) {
    const R = 78, C = 2 * Math.PI * R;
    const render = () => {
      el.innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false"><defs><path id="seal-p" d="M100 100m-${R} 0a${R} ${R} 0 1 1 ${R * 2} 0a${R} ${R} 0 1 1 -${R * 2} 0"/></defs>
        <g class="seal__ring"><text><textPath href="#seal-p" textLength="${C.toFixed(0)}" lengthAdjust="spacing">${esc(t('seal.text'))}</textPath></text></g>
        <circle cx="100" cy="100" r="54" fill="none" stroke="rgba(255,255,255,.2)"/><g transform="translate(86 86) scale(1.17)"><path fill="#6DBE84" d="${SPARK}"/></g></svg>`;
      const tx = $('text', el);
      const fit = () => { const L = safe(() => tx.getComputedTextLength()) || 0; if (L > C * 1.02) tx.style.fontSize = (12.5 * C / L * .97).toFixed(2) + 'px'; };
      if (document.fonts) document.fonts.ready.then(fit); fit();
    };
    render(); onLang(render);
    if (REDUCE) return;
    let a = 0, vis = false, run = false;
    const loop = () => {
      if (!vis) { run = false; return; }
      a = (a + .12 + Math.min(Math.abs(scrollVel) * .06, 4)) % 360; const g = $('.seal__ring', el); if (g) g.setAttribute('transform', `rotate(${a.toFixed(2)} 100 100)`);
      requestAnimationFrame(loop);
    };
    const go = () => { if (vis && !run) { run = true; requestAnimationFrame(loop); } };
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; go(); }).observe(el);
    else { vis = true; go(); }
  }

  const EX_Q = { m2: 50, window: 6, balcony: 2, carpetM2: 12, lawnM2: 100 };
  function priceTable(el) {
    const render = () => {
      el.innerHTML = `<table class="ptable"><thead><tr><th scope="col">${esc(t('pricing.service'))}</th><th scope="col">${esc(t('pricing.price'))}</th><th scope="col">${esc(t('pricing.example'))}</th></tr></thead><tbody>
      ${Object.keys(KR.services).map(k => {
        const sv = KR.services[k], q = EX_Q[sv.unit], est = KR.estimate({ service: k, qty: q });
        return `<tr><td><a class="ptable__svc" href="services.html#${k}" style="text-decoration:none"><i>${ICON[sv.icon]}</i>${esc(t('svc.' + k + '.name'))}</a></td><td class="ptable__price">${esc(t('rate.' + sv.unit, { p: sv.rate }))}</td><td class="ptable__ex">${q} ${esc(t('u.' + sv.unit))} → ${esc(t('price.from', { p: fmt(est.total) }))}</td></tr>`;
      }).join('')}</tbody></table>`;
    };
    render(); onLang(render);
  }
  function extrasTable(el) {
    const X = KR.extras;
    const rows = [['extras.windows', X.windows], ['extras.balcony', X.balcony], ['extras.carpet', X.carpetM2], ['extras.lawn', X.lawnM2], ['calc.ex.fridge', X.fridge], ['calc.ex.oven', X.oven], ['calc.ex.cabinets', X.cabinets]];
    const render = () => {
      el.innerHTML = `<table class="ptable"><thead><tr><th scope="col">${esc(t('extras.item'))}</th><th scope="col">${esc(t('extras.price'))}</th></tr></thead><tbody>
        ${rows.map(r => `<tr><td>${esc(t(r[0]))}</td><td class="ptable__price">${r[1]} ₾</td></tr>`).join('')}
        <tr><td>${esc(t('x.heavy'))}</td><td class="ptable__price">+${Math.round(KR.heavy * 100)}%</td></tr>
        <tr><td>${esc(t('x.off'))}</td><td class="ptable__price">+${Math.round(KR.offHours * 100)}%</td></tr>
        <tr><td>${esc(t('x.night'))}</td><td class="ptable__price">+${Math.round(KR.nightHours * 100)}%</td></tr>
        ${['weekly', 'biweekly', 'monthly'].map(k => `<tr><td>${esc(t('x.rep', { r: t('book.r.' + k) }))}</td><td class="ptable__price ptable__price--minus">−${Math.round(KR.repeat[k] * 100)}%</td></tr>`).join('')}</tbody></table>`;
    };
    render(); onLang(render);
  }
  function places(el) {
    const render = () => { el.innerHTML = KR.areas.map((a, i) => `<li${i === 0 ? ' class="is-main"' : ''}>${esc(t('place.' + a))}</li>`).join(''); };
    render(); onLang(render);
  }
  function map(el) {
    const center = () => { const sv = el.firstElementChild; if (sv && el.scrollWidth > el.clientWidth + 4) el.scrollLeft = sv.offsetLeft + sv.offsetWidth * .56 - el.clientWidth / 2; };
    const render = () => { el.innerHTML = mapSVG(); requestAnimationFrame(center); };
    render(); onLang(render); addEventListener('load', center, { once: true });
  }
  function faqList(el) {
    el.innerHTML = Array.from({ length: 9 }, (_, n) => {
      const i = n + 1, v = i === 8 ? 'h=cancelHours' : 'h=guaranteeHours';
      return `<div class="faq__item"><h3 style="font:inherit;margin:0"><button class="faq__q" type="button" id="fq${i}" aria-expanded="false" aria-controls="fa${i}"><span data-i18n="faq.${i}.q"></span><span class="faq__icon" aria-hidden="true"></span></button></h3>
        <div class="faq__a" id="fa${i}" role="region" aria-labelledby="fq${i}"><div><p data-i18n="faq.${i}.a" data-vars="${v}"></p></div></div></div>`;
    }).join('');
    el.addEventListener('click', e => {
      const b = e.target.closest('.faq__q'); if (!b) return;
      const it = b.closest('.faq__item'), open = !it.classList.contains('is-open');
      it.classList.toggle('is-open', open); b.setAttribute('aria-expanded', String(open));
    });
  }
  function svcRows(el) {
    el.innerHTML = Object.keys(KR.services).map((k, i) => `<article class="svc-row" id="${k}">
      <div class="svc-row__num" aria-hidden="true">0${i + 1}</div>
      <div data-rv><div class="svc-row__art" data-art="svc-${k}"></div><h2 class="h2" data-i18n="svc.${k}.name"></h2><p class="lead" data-i18n="svc.${k}.long"></p>
        <div class="svc-row__foot"><div><div class="small muted" data-i18n="svc.price"></div><div class="svc-row__price" data-rate="${k}"></div></div><a class="btn" href="booking.html?service=${k}"><span data-i18n="svc.book"></span>${ICON.arrow}</a></div></div>
      <div data-rv style="--d:120ms"><p class="calc__label" data-i18n="svc.included"></p><ul class="svc-row__inc" data-i18n-list="svc.${k}.inc" data-check></ul></div>
    </article>`).join('');
  }
  function reviews(sec) {
    const list = KR.reviews || [];
    if (!list.length) { sec.hidden = true; return; }
    sec.hidden = false;
    const track = $('[data-review-track]', sec);
    const render = () => { track.innerHTML = list.map(r => `<figure class="review"><blockquote>“${esc(r.text[lang] || r.text.ka || r.text.en)}”</blockquote><footer><strong>${esc(r.name)}</strong> · ${esc(r.district)} · ${esc(t('svc.' + r.service + '.name'))}</footer></figure>`).join(''); };
    render(); onLang(render);
    const go = d => track.scrollBy({ left: d * (track.firstElementChild ? track.firstElementChild.offsetWidth + 18 : 300), behavior: REDUCE ? 'auto' : 'smooth' });
    $$('[data-dir]', sec).forEach(b => b.addEventListener('click', () => go(+b.dataset.dir)));
    track.tabIndex = 0;
    track.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
  }

  /* calculator */
  function mountCalc(el) {
    const id = 'c' + Math.random().toString(36).slice(2, 7);
    const q0 = stateFromQuery();
    const s = Object.assign({ service: 'renovation', qty: KR.qty.m2.def, windows: 0, balconies: 0, carpet: 0 }, PAGE === 'pricing' ? q0 : {});
    FLAGS.forEach(k => { s[k] = !!s[k]; });
    if (!s.qty) s.qty = KR.qty[KR.services[s.service].unit].def;
    const radio = (name, val, key, checked) => `<label class="chip"><input type="radio" name="${id}-${name}" value="${val}"${checked ? ' checked' : ''}><span data-i18n="${key}"></span></label>`;
    const tile = k => `<label class="ctile"><input type="radio" name="${id}-svc" value="${k}"${k === s.service ? ' checked' : ''}><span class="ctile__in"><i class="ctile__ic">${ICON[KR.services[k].icon] || ''}</i><span class="ctile__n" data-i18n="svc.${k}.name"></span><span class="ctile__p" data-rate-of="${k}"></span><b class="ctile__ok" aria-hidden="true">✓</b></span></label>`;
    el.innerHTML = `<div class="calc calc--live">
      <div class="calc__form">
        <fieldset><legend class="calc__label" data-i18n="calc.service"></legend><div class="ctiles">${Object.keys(KR.services).map(tile).join('')}</div></fieldset>
        <div class="cqty"><div class="qty-row"><label class="calc__label" for="${id}-n" data-q-label style="margin:0"></label><div class="qty-num"><input id="${id}-n" type="number" inputmode="numeric" data-q-num></div></div>
          <div class="cqty__track"><input type="range" class="range" data-q-range aria-hidden="true" tabindex="-1"><output class="cqty__bub" data-q-bub aria-hidden="true"></output></div>
          <div class="qpick" data-qpick></div></div>
        <div class="two">
          <fieldset><legend class="calc__label" data-i18n="calc.condition"></legend><div class="chips">${radio('cond', 0, 'calc.cond.normal', !s.heavy)}${radio('cond', 1, 'calc.cond.heavy', s.heavy)}</div></fieldset>
          <fieldset><legend class="calc__label" data-i18n="calc.time"></legend><div class="chips">${radio('time', 0, 'calc.time.std', !s.off && !s.night)}${radio('time', 1, 'calc.time.off', s.off)}${radio('time', 2, 'calc.time.night', s.night)}</div></fieldset>
        </div>
        <fieldset data-repeat><legend class="calc__label" data-i18n="book.repeat"></legend><div class="chips">${Object.keys(KR.repeat).map(k => radio('rep', k, 'book.r.' + k, (s.repeat || 'once') === k)).join('')}</div></fieldset>
        <fieldset data-extras><legend class="calc__label" data-i18n="calc.extras"></legend>
          <div class="steppers">${stepperHTML(id, 'windows', 'calc.windows', s.windows)}${stepperHTML(id, 'balconies', 'calc.balconies', s.balconies)}${stepperHTML(id, 'carpet', 'calc.carpet', s.carpet)}${stepperHTML(id, 'lawn', 'calc.lawn', s.lawn)}</div>
          <div class="chips">${['fridge', 'oven', 'cabinets'].map(k => `<label class="chip"><input type="checkbox" data-x="${k}"${s[k] ? ' checked' : ''}><span data-i18n="calc.ex.${k}"></span></label>`).join('')}</div>
        </fieldset>
      </div>
      <aside class="calc__out" aria-live="polite"><div class="calc__stick">
        <div class="calc__art" data-calc-art aria-hidden="true"></div>
        <span class="calc__label" data-i18n="calc.total"></span>
        <div class="calc__total" data-total-box><span data-total>0</span><span class="cur">₾</span></div>
        <div class="calc__range" data-range></div>
        <div class="calc__meta"><span class="calc__chip"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg><span data-dur-h></span></span><span class="calc__chip"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="16.5" cy="9" r="2.6"/><path d="M15.5 14.2c2.4-.3 4.4 1.2 5 4.3"/></svg><span data-dur-t></span></span></div>
        <ul class="calc__bd" data-bd></ul>
        <ul class="calc__trust"><li data-i18n="trust.pay"></li><li data-i18n="trust.guarantee"></li><li data-i18n="trust.days"></li></ul>
        <p class="calc__note" data-i18n="calc.note"></p>
        <div class="calc__actions"><a class="btn btn--light btn--block" data-book href="booking.html"><span data-i18n="calc.book"></span>${ICON.arrow}</a>
          ${el.hasAttribute('data-more') ? `<a class="link-arrow" href="pricing.html"><span data-i18n="calc.more"></span>${ICON.arrow}</a>` : ''}</div>
      </div></aside></div><button type="button" class="calc__float" data-float aria-hidden="true" tabindex="-1"><small data-i18n="calc.total"></small><b><span data-float-v>0</span> ₾</b></button>`;
    const num = $('[data-q-num]', el), range = $('[data-q-range]', el), qLabel = $('[data-q-label]', el), extras = $('[data-extras]', el);
    const unit = () => KR.services[s.service].unit;
    function syncQty() {
      const q = KR.qty[unit()];
      range.min = q.min; range.max = q.max; range.step = q.step; num.min = q.min; num.max = q.hardMax; num.step = q.step;
      const rv = Math.min(Math.max(s.qty, q.min), q.max);
      range.value = rv; num.value = s.qty;
      range.style.setProperty('--p', ((rv - q.min) / (q.max - q.min) * 100) + '%');
      qLabel.textContent = t('q.' + unit());
      extras.hidden = !KR.services[s.service].extras; $('[data-repeat]', el).hidden = !KR.services[s.service].regular;
      bubble(); picks();
    }
    /* live extras: value bubble over the slider, quick-pick sizes, service drawing, rates on tiles */
    const QP = { m2: [30, 60, 100, 150, 250], window: [4, 8, 12, 20], balcony: [1, 2, 3, 4], carpetM2: [6, 12, 20, 40], lawnM2: [100, 300, 600, 1000] };
    const bub = $('[data-q-bub]', el), qp = $('[data-qpick]', el), artBox = $('[data-calc-art]', el), totalBox = $('[data-total-box]', el);
    function bubble() { const q = KR.qty[unit()], rv = Math.min(Math.max(s.qty, q.min), q.max); bub.textContent = s.qty + ' ' + t('u.' + unit()); bub.style.left = 'calc(' + ((rv - q.min) / (q.max - q.min) * 100) + '% + ' + (11 - (rv - q.min) / (q.max - q.min) * 22) + 'px)'; }
    function picks() { qp.innerHTML = QP[unit()].map(v => `<button type="button" class="qpick__b${v === s.qty ? ' is-on' : ''}" data-pick="${v}">${v}<small>${esc(t('u.' + unit()))}</small></button>`).join(''); }
    function rates() { $$('[data-rate-of]', el).forEach(n => { const sv = KR.services[n.dataset.rateOf]; n.textContent = t('rate.' + sv.unit, { p: sv.rate }); }); }
    let artKey = '';
    function art() {
      if (!window.KR_ART || artKey === s.service) return; artKey = s.service;
      const old = artBox.firstElementChild, nu = document.createElement('div'); nu.className = 'calc__art-i'; nu.innerHTML = KR_ART.get('svc-' + s.service);
      artBox.appendChild(nu); requestAnimationFrame(() => { nu.classList.add('is-in'); if (old) { old.classList.remove('is-in'); setTimeout(() => old.remove(), 450); } });
    }
    let lastTotal = null;
    function render() {
      const est = KR.estimate(s), d = KR.duration(s);
      countTo($('[data-total]', el), est.total);
      if (lastTotal !== null && lastTotal !== est.total && !REDUCE) { totalBox.classList.remove('is-bump'); void totalBox.offsetWidth; totalBox.classList.add('is-bump'); }
      lastTotal = est.total;
      $('[data-range]', el).textContent = t('calc.range', { a: fmt(est.total), b: fmt(Math.ceil(est.total * 1.15 / KR.roundTo) * KR.roundTo) });
      $('[data-dur-h]', el).textContent = t('calc.hours', { a: d.from, b: d.to });
      $('[data-dur-t]', el).textContent = t('calc.team', { n: d.team });
      $('[data-bd]', el).innerHTML = bdHTML(est, s);
      $('[data-book]', el).href = 'booking.html?' + stateToQuery(s);
      $$('.qpick__b', el).forEach(b => b.classList.toggle('is-on', +b.dataset.pick === s.qty));
      art();
      $('[data-float-v]', el).textContent = fmt(est.total);
    }
    /* phones: little price pill while the options are on screen but the price panel is not */
    if ('IntersectionObserver' in window) {
      const fl = $('[data-float]', el), vis = { calc: false, out: false };
      const upd = () => fl.classList.toggle('is-on', vis.calc && !vis.out && innerWidth <= 960);
      const io = new IntersectionObserver(es => { es.forEach(x => { vis[x.target === el ? 'calc' : 'out'] = x.isIntersecting; }); upd(); }, { threshold: 0 });
      io.observe(el); io.observe($('.calc__total', el));
      fl.addEventListener('click', () => $('.calc__out', el).scrollIntoView({ behavior: REDUCE ? 'auto' : 'smooth', block: 'center' }));
    }
    onLang(rates); rates();
    el.addEventListener('change', e => {
      const x = e.target;
      if (x.name === id + '-svc') { const old = unit(); s.service = x.value; if (unit() !== old) s.qty = KR.qty[unit()].def; syncQty(); }
      else if (x.name === id + '-cond') s.heavy = x.value === '1';
      else if (x.name === id + '-time') { s.off = x.value === '1'; s.night = x.value === '2'; }
      else if (x.name === id + '-rep') s.repeat = x.value;
      else if (x.dataset.x) s[x.dataset.x] = x.checked;
      else if (x === num) { const q = KR.qty[unit()]; s.qty = Math.min(Math.max(parseInt(num.value, 10) || q.min, q.min), q.hardMax); syncQty(); }
      render();
    });
    range.addEventListener('input', () => { s.qty = +range.value; num.value = s.qty; const q = KR.qty[unit()]; range.style.setProperty('--p', ((s.qty - q.min) / (q.max - q.min) * 100) + '%'); bubble(); render(); });
    num.addEventListener('input', () => { const q = KR.qty[unit()], v = parseInt(num.value, 10); if (v >= q.min && v <= q.hardMax) { s.qty = v; const rv = Math.min(v, q.max); range.value = rv; range.style.setProperty('--p', ((rv - q.min) / (q.max - q.min) * 100) + '%'); bubble(); render(); } });
    el.addEventListener('click', e => {
      const pk = e.target.closest('[data-pick]'); if (pk) { s.qty = +pk.dataset.pick; syncQty(); render(); return; }
      const b = e.target.closest('[data-step]'); if (!b) return;
      const k = b.dataset.step, [mn, mx, st] = STEP_LIMITS[k];
      s[k] = Math.min(mx, Math.max(mn, (s[k] || 0) + st * +b.dataset.d));
      $(`[data-out="${k}"]`, el).textContent = s[k]; render();
    });
    syncQty(); render();
    onLang(() => { syncQty(); render(); });
  }

  /* before / after */
  function beforeAfter(el) {
    const r = $('.ba__range', el), set = v => el.style.setProperty('--pos', v + '%');
    r.addEventListener('input', () => set(r.value)); set(r.value);
    const tabs = el.parentElement && $('[data-ba-tabs]', el.parentElement);
    if (tabs && window.KR_ART) {
      const keys = KR_ART.SCENES;
      tabs.innerHTML = keys.map((k, i) => `<button type="button" role="tab" data-ba-k="${k}" aria-selected="${i === 0}"><small>0${i + 1}</small><span data-i18n="ba.t.${k}"></span></button>`).join('');
      const show = k => {
        $$('[data-ba-k]', tabs).forEach(b => b.setAttribute('aria-selected', String(b.dataset.baK === k)));
        const go = () => { $('.ba__after', el).innerHTML = KR_ART.scene(k, false); $('.ba__before', el).innerHTML = KR_ART.scene(k, true); el.classList.remove('is-swap'); };
        if (REDUCE) go(); else { el.classList.add('is-swap'); setTimeout(go, 260); }
      };
      tabs.addEventListener('click', e => { const b = e.target.closest('[data-ba-k]'); if (b && b.getAttribute('aria-selected') !== 'true') show(b.dataset.baK); });
      tabs.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const cur = keys.indexOf(($('[aria-selected="true"]', tabs) || {}).dataset.baK), n = (cur + (e.key === 'ArrowRight' ? 1 : -1) + keys.length) % keys.length;
        show(keys[n]); $(`[data-ba-k="${keys[n]}"]`, tabs).focus();
      });
    }
    if (REDUCE || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return; io.disconnect();
      const t0 = performance.now(), d = 1800;
      const step = now => { const p = Math.min(1, (now - t0) / d); const v = 50 + Math.sin(p * Math.PI * 2) * 22 * (1 - p); set(v); r.value = v; if (p < 1) requestAnimationFrame(step); };
      setTimeout(() => requestAnimationFrame(step), 400);
    }, { threshold: .5 });
    io.observe(el);
  }

  /* contact page call-back form */
  function callbackForm(form) {
    const name = form.elements.name, phone = form.elements.phone, consent = form.elements.consent;
    maskPhone(phone);
    phone.addEventListener('blur', () => { if (phone.value && !validPhone(phone.value)) setErr(phone, 'err.phone'); });
    form.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid')) setErr(e.target, null); });
    form.addEventListener('submit', async e => {
      e.preventDefault();
      let first = null;
      const chk = (ok, inp, key) => { setErr(inp, ok ? null : key); if (!ok && !first) first = inp; };
      chk(name.value.trim().length > 1, name, 'err.required');
      chk(validPhone(phone.value), phone, 'err.phone');
      chk(consent.checked, consent, 'err.consent');
      if (first) { first.focus(); return; }
      const btn = $('button[type=submit]', form), lbl = $('span', btn), errBox = $('[data-form-err]', form);
      btn.disabled = true; btn.classList.add('is-busy'); lbl.dataset.i18n = 'form.sending'; lbl.textContent = t('form.sending'); errBox.hidden = true;
      try {
        await submit({ type: 'callback', name: name.value.trim().slice(0, 80), phone: '+995' + phoneDigits(phone.value), message: form.elements.message.value.trim().slice(0, 1500), hp: form.elements.website ? form.elements.website.value : '' });
        track('Contact', { form: 'callback' });
        form.hidden = true;
        const ok = $('[data-success]', form.parentNode); ok.hidden = false; ok.focus();
      } catch (err) { errBox.hidden = false; }
      finally { btn.disabled = false; btn.classList.remove('is-busy'); lbl.dataset.i18n = 'form.send'; lbl.textContent = t('form.send'); }
    });
  }

  /* cookie consent (+ Facebook Pixel only after "accept") */
  function loadPixel() {
    if (!KR.pixelId || window.fbq) return;
    /* eslint-disable */
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', KR.pixelId); window.fbq('track', 'PageView');
  }
  function cookie() {
    const c = ls.get('kr-consent');
    if (c === 'all') loadPixel();
    if (c || TEST) return;
    const yes = () => { loadPixel(); if (window.krGTM) window.krGTM(); };
    const el = document.createElement('div');
    el.className = 'cookie'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', t('legal.cookies.t'));
    el.innerHTML = `<p data-i18n="cookie.text"></p><div class="cookie__btns"><button class="btn btn--sm btn--light" type="button" data-c="all" data-i18n="cookie.ok"></button><button class="btn btn--sm btn--line-light" type="button" data-c="necessary" data-i18n="cookie.no"></button><a href="legal.html#cookies" data-i18n="cookie.more"></a></div>`;
    document.body.appendChild(el); applyI18n(el);
    setTimeout(() => el.classList.add('is-on'), 2600);
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-c]'); if (!b) return;
      ls.set('kr-consent', b.dataset.c); if (b.dataset.c === 'all') yes();
      el.classList.remove('is-on'); setTimeout(() => el.remove(), 800);
    });
  }

  /* ---------- motion: smooth scroll, header, menu, reveals ---------- */
  let lenis = null;
  function hdrOffset() { return (parseInt(getComputedStyle(root).getPropertyValue('--hdr'), 10) || 76) + 12; }
  function scrollToEl(target, opts) {
    opts = opts || {};
    const el = typeof target === 'string' ? (target === '#top' || target === '#' ? document.body : safe(() => $(target))) : target;
    if (!el) return;
    // target measured now (after any layout change); afterwards we check where we landed and correct it,
    // so a page that changed height mid-scroll can never leave the visitor halfway down
    const want = () => el === document.body ? 0 : Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - hdrOffset()));
    const jump = y => { if (lenis) { lenis.resize(); lenis.scrollTo(y, { immediate: true, force: true }); } window.scrollTo(0, y); };
    const settle = () => { const y = want(); if (Math.abs(window.scrollY - y) > 24 && !(y > window.scrollY && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2)) jump(y); };
    const y = want();
    if (opts.instant || REDUCE) { jump(y); requestAnimationFrame(() => requestAnimationFrame(settle)); return; }
    const dur = opts.duration || 0.9;
    if (lenis) { lenis.resize(); lenis.scrollTo(y, { force: true, duration: dur, onComplete: settle }); }
    else window.scrollTo({ top: y, behavior: 'smooth' });
    setTimeout(settle, dur * 1000 + 120);
  }
  let menuOpen = false;
  function setMenu(open) {
    const menu = $('#menu'), b = $('.burger');
    menuOpen = open;
    menu.classList.toggle('is-open', open); menu.setAttribute('aria-hidden', String(!open));
    b.setAttribute('aria-expanded', String(open));
    $('.sr', b).dataset.i18n = open ? 'nav.close' : 'nav.menu'; $('.sr', b).textContent = t(open ? 'nav.close' : 'nav.menu');
    document.body.style.overflow = open ? 'hidden' : '';
    if (lenis) open ? lenis.stop() : lenis.start();
    $('#hdr').classList.remove('is-hidden');
    if (motion.onScroll) motion.onScroll();
    if (open) setTimeout(() => { const a = $('.menu__links a', menu); if (a) a.focus(); }, 300);
  }
  function motion() {
    if (false && window.Lenis) { // smooth-scroll helper off: native scrolling responds instantly and is lighter
      lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true }); window.KR_LENIS = lenis;
      const raf = time => { lenis.raf(time); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    const hdr = $('#hdr'), ctEl = $('.ct'); let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY, dy = y - lastY;
      scrollVel = dy;
      hdr.classList.toggle('is-scrolled', y > 20 || menuOpen);
      if (!menuOpen && Math.abs(dy) > 2 && !(ctEl && ctEl.classList.contains('is-open'))) hdr.classList.toggle('is-hidden', dy > 0 && y > 420);
      scrollFns.forEach(fn => fn());
      lastY = y;
    };
    motion.onScroll = onScroll;
    let scrollT = 0; const root = document.documentElement;
    addEventListener('scroll', () => {
      if (!scrollT) root.classList.add('is-scrolling');
      clearTimeout(scrollT); scrollT = setTimeout(() => { root.classList.remove('is-scrolling'); scrollT = 0; }, 180);
    }, { passive: true });
    let scrollRaf = 0;
    addEventListener('scroll', () => { if (!scrollRaf) scrollRaf = requestAnimationFrame(() => { scrollRaf = 0; onScroll(); }); }, { passive: true });
    hdr.style.transition = 'none'; onScroll(); void hdr.offsetWidth;
    requestAnimationFrame(() => requestAnimationFrame(() => { hdr.style.transition = ''; }));
    $('.burger').addEventListener('click', () => setMenu(!menuOpen));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && menuOpen) { setMenu(false); $('.burger').focus(); } });
    let rzRaf = 0;
    addEventListener('resize', () => { if (!rzRaf) rzRaf = requestAnimationFrame(() => { rzRaf = 0; if (menuOpen && innerWidth > 960) setMenu(false); }); }, { passive: true });
    document.addEventListener('click', e => {
      const lb = e.target.closest('[data-lang]'); if (lb) { if (lb.dataset.lang !== lang) langBurst(lb); setLang(lb.dataset.lang); if (menuOpen && lb.closest('#menu')) { clearTimeout(setMenu.lt); setMenu.lt = setTimeout(() => { if (!setLang.busy && !setLang.pending) setMenu(false); else setMenu.lt = setTimeout(() => setMenu(false), 1200); }, 700); } return; }
      const tb = e.target.closest('.theme-btn'); if (tb) { const nx = themePref() === 'dark' ? 'light' : 'dark'; themeSet(nx); applyTheme(true, tb); return; }
      const soon = e.target.closest('[data-soon]'); if (soon) { e.preventDefault(); toast(t('toast.soon')); return; }
      const top = e.target.closest('[data-top]'); if (top) { e.preventDefault(); scrollToEl('#top'); return; }
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download')) return;
      const raw = a.getAttribute('href');
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
      if (raw.charAt(0) === '#' || (url.pathname === location.pathname && url.hash)) { e.preventDefault(); if (menuOpen) setMenu(false); scrollToEl(url.hash || '#top'); return; }
      if (!/(\.html|\/)$/.test(url.pathname)) return;
      e.preventDefault(); leave(url.href);
    });
  }
  function leave(href) {
    if (navigator.onLine === false) { toast(t('err.offline'), 'warn'); return; } /* no internet: stay here instead of a browser error page */
    if (REDUCE) { location.href = href; return; }
    ss.set('kr-curtain', '1');
    const c = $('#curtain'); c.classList.remove('is-out', 'is-wait'); void c.offsetWidth; c.classList.add('is-in');
    setTimeout(() => { location.href = href; }, 720);
    setTimeout(() => c.classList.add('is-wait'), 2200); /* next page is slow to arrive: say so, kindly */
  }
  addEventListener('pageshow', e => { if (e.persisted) { const c = $('#curtain'); if (c) c.classList.remove('is-in', 'is-wait'); ss.del('kr-curtain'); } });

  /* stats: whole numbers count up from 0 the first time they come into view */
  function countUps() {
    const els = $$('.stats strong').filter(el => /^\d+$/.test(el.textContent.trim()));
    if (TEST || REDUCE || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return; io.unobserve(en.target);
      const el = en.target, to = +el.textContent.trim(), t0 = performance.now(), d = 900;
      const step = now => { const p = Math.min(1, (now - t0) / d); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); else el.textContent = to; };
      requestAnimationFrame(step);
    }), { threshold: .6 });
    els.forEach(el => io.observe(el));
  }
  function startReveals() {
    countUps();
    const els = $$('[data-rv], .split, .steps');
    if (TEST || REDUCE || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px 12% 0px', threshold: 0 }); // starts a little before it scrolls in, so nothing looks half-loaded
    els.forEach(e => io.observe(e));
    pauseOffscreen();
  }

  /* ---------- intro: loader (first visit per session) or curtain (page change) ---------- */
  /* decorative loops (birds, smoke, sparkles) only run in the part of the page on screen: big saving on phones */
  function pauseOffscreen() {
    if (pauseOffscreen.done || !('IntersectionObserver' in window)) return; pauseOffscreen.done = true;
    const io = new IntersectionObserver(es => es.forEach(en => en.target.classList.toggle('kr-off', !en.isIntersecting)), { rootMargin: '120px 0px' });
    $$('main > *, .ftr').forEach(el => io.observe(el));
  }
  function ready() {
    if (ready.done) return; ready.done = true;
    root.classList.add('is-ready');
    startReveals();
    // sections off-screen are skipped by content-visibility; re-land #anchor jumps once real heights are known
    const h = location.hash && location.hash.length > 1 ? safe(() => document.getElementById(decodeURIComponent(location.hash.slice(1)))) : null;
    if (h) {
      let moved = false; const mark = () => { moved = true; };
      ['wheel', 'touchstart', 'keydown'].forEach(e => addEventListener(e, mark, { once: true, passive: true }));
      [120, 700].forEach(ms => setTimeout(() => { if (!moved) h.scrollIntoView({ block: 'start' }); }, ms));
    }
  }
  const fontsReady = () => Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 600))]);
  function intro() {
    if (root.classList.contains('is-curtain')) {
      ss.del('kr-curtain'); ss.set('kr-seen', '1');
      const c = $('#curtain'); void c.offsetWidth;
      setTimeout(() => { if (root.classList.contains('is-curtain')) c.classList.add('is-wait'); }, 1000);
      fontsReady().then(() => {
        if (!root.classList.contains('is-curtain')) return;
        root.classList.remove('is-curtain'); c.classList.add('is-out');
        setTimeout(ready, 280); setTimeout(() => c.classList.remove('is-out'), 1000);
      });
      setTimeout(() => { if (root.classList.contains('is-curtain')) { root.classList.remove('is-curtain'); c.classList.add('is-out'); ready(); setTimeout(() => c.classList.remove('is-out'), 1000); } }, 1600);
      return;
    }
    ss.set('kr-seen', '1');
    requestAnimationFrame(ready);
  }

  /* ---------- auto-update: a page left open picks up a new site version by itself ---------- */
  (() => {
    const mine = (document.querySelector('meta[name="kr-version"]') || {}).content;
    if (!mine || TEST || !/^https?:$/.test(location.protocol)) return;
    let last = 0;
    const check = () => {
      if (document.visibilityState !== 'visible' || Date.now() - last < 60000) return;
      last = Date.now();
      fetch('/version.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => {
        if (!j || !j.v || j.v === mine) return;
        // never interrupt someone mid-booking or typing in a form: those pages pick up the new version on their next visit
        if (PAGE === 'booking' || [...document.querySelectorAll('input, textarea')].some(el => el.type !== 'radio' && el.type !== 'checkbox' && el.value)) return;
        location.reload();
      }).catch(() => { /* offline: try again later */ });
    };
    document.addEventListener('visibilitychange', check);
    addEventListener('focus', check);
    setInterval(check, 5 * 60000);
  })();

  /* ---------- test-mode checks ---------- */
  function selfTest() {
    const keys = Object.keys(DICT.en || {});
    LANGS.forEach(l => {
      const d = DICT[l] || {};
      keys.forEach(k => { if (d[k] == null) report('missing key ' + l + ': ' + k); else if (Array.isArray(DICT.en[k]) !== Array.isArray(d[k])) report('type mismatch ' + l + ': ' + k); });
      Object.keys(d).forEach(k => { if (DICT.en[k] == null) report('extra key ' + l + ': ' + k); });
    });
    $$('[data-i18n]').forEach(el => { if (!el.textContent.trim() && !el.innerHTML.trim()) report('empty text: ' + el.dataset.i18n); });
    $$('a[href]').forEach(a => { const h = a.getAttribute('href'); if (h.charAt(0) === '#' && h.length > 1 && h !== '#top' && !safe(() => $(h))) report('broken anchor ' + h); });
    const st = document.createElement('meta'); st.name = 'kr-test'; st.content = errors.length ? 'FAIL' : 'OK'; document.head.appendChild(st);
    if (errors.length) report('--- ' + errors.length + ' problem(s)');
    else { const ok = document.createElement('div'); ok.id = 'kr-ok'; ok.textContent = 'SELF-TEST OK · ' + lang; ok.style.cssText = 'position:fixed;top:6px;right:6px;z-index:9999;background:#6F8C7E;color:#fff;font:11px monospace;padding:4px 8px;border-radius:6px'; document.body.appendChild(ok); }
  }

  /* ---------- public API (used by booking.js) ---------- */
  Object.assign(KR, {
    t: t, lang: () => lang, locale: () => LOCALE[lang], applyI18n: applyI18n, onLang: onLang, icon: ICON, esc: esc, fmt: fmt, toast: toast, track: track,
    setErr: setErr, maskPhone: maskPhone, validPhone: validPhone, phoneDigits: phoneDigits, submit: submit, bdHTML: bdHTML, countTo: countTo,
    stateFromQuery: stateFromQuery, stepperHTML: stepperHTML, STEP_LIMITS: STEP_LIMITS, waHref: waHref, contactLinks: contactLinks, scrollTo: scrollToEl, report: report
  });

  /* ---------- init ---------- */
  function init() {
    if (window.KR_ART) KR_ART.defs();
    buildLayout();
    $$('[data-hero-house]').forEach(house);
    $$('[data-svc-grid]').forEach(svcGrid);
    $$('[data-districts]').forEach(districts);
    $$('[data-explorer]').forEach(explorer);
    $$('[data-seal]').forEach(seal);
    $$('[data-ptable]').forEach(priceTable);
    $$('[data-extras-table]').forEach(extrasTable);
    $$('[data-places]').forEach(places);
    $$('[data-map]').forEach(map);
    $$('[data-faq]').forEach(faqList);
    $$('[data-svc-rows]').forEach(svcRows);
    $$('[data-calc]').forEach(mountCalc);
    $$('[data-reviews]').forEach(reviews);
    $$('[data-scene]').forEach(el => { el.innerHTML = SCENES[el.dataset.scene](); });
    if (window.KR_ART) $$('[data-art]').forEach(el => { el.innerHTML = KR_ART.get(el.dataset.art); });
    $$('[data-icon]').forEach(el => { el.innerHTML = ICON[el.dataset.icon] || ''; });
    $$('[data-ba]').forEach(beforeAfter);
    $$('form[data-callback]').forEach(callbackForm);
    document.dispatchEvent(new CustomEvent('kr:build'));
    applyI18n(); contactLinks(); setMeta(); applyTheme(false); onLang(() => applyTheme(false));
    root.classList.add('kr-built');
    langPill(); if (window.ResizeObserver) { const ro = new ResizeObserver(() => langPill()); $$('.langs').forEach(g => ro.observe(g)); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(langPill);
    motion(); cookie();
    intro();
    // brand fonts (≈1 MB on a first visit) are requested only after the first screen has been painted
    (() => {
      const go = () => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => { if (window.krFonts) window.krFonts(); }, 0)));
      // wait for the first real paint (heavy pages paint later than the first animation frames), then two more frames
      if (window.PerformanceObserver && (PerformanceObserver.supportedEntryTypes || []).indexOf('paint') >= 0) {
        try { const po = new PerformanceObserver(l => { if (l.getEntriesByName('first-contentful-paint').length) { po.disconnect(); go(); } }); po.observe({ type: 'paint', buffered: true }); } catch (e) { go(); }
      } else go();
    })();
    if (TEST) {
      selfTest();
      const sy = (location.search.match(/[?&]y=(\d+)/) || [])[1];
      if (sy) { const el = $((location.search.match(/[?&]at=([\w-]+)/) || [])[1] ? '#' + location.search.match(/[?&]at=([\w-]+)/)[1] : 'body'); window.scrollTo(0, (el === document.body ? 0 : el.getBoundingClientRect().top + scrollY) + +sy); if (motion.onScroll) motion.onScroll();
        (() => {
          const d = { scrollY: Math.round(scrollY), hdrScrolled: $('#hdr').classList.contains('is-scrolled'), hdrHidden: $('#hdr').classList.contains('is-hidden') };
          const box = document.createElement('pre'); box.id = 'kr-probe'; box.style.cssText = 'position:absolute;top:120px;left:20px;z-index:9999;background:#ff0;color:#000;font:14px monospace;padding:10px;white-space:pre-wrap;max-width:900px';
          box.textContent = JSON.stringify(d, null, 1); document.body.appendChild(box);
        })(); }
    }
  }
  // scripts are deferred: wait for DOMContentLoaded so page scripts after this one (booking.js) can hook 'kr:build' first
  const go = () => { if (go.done) return; go.done = true; init(); };
  if (document.readyState === 'complete') go(); else { document.addEventListener('DOMContentLoaded', go); addEventListener('load', go); }
})();
