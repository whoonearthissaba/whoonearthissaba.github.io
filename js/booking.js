/* Kriala Group · booking flow
   1 service → 2 space & extras → 3 day & start time → 4 address & contact → 5 review → thank you
   Prices, surcharges, discounts and time slots all come from config.js. */
(function () {
  'use strict';
  const KR = window.KR;
  if (document.documentElement.dataset.page !== 'booking') return;
  document.addEventListener('kr:build', build);

  function build() {
    const host = document.querySelector('[data-booking]');
    if (!host) return;
    const t = KR.t, I = KR.icon, esc = KR.esc, ART = window.KR_ART;
    const $ = (sel, r = host) => r.querySelector(sel), $$ = (sel, r = host) => Array.from(r.querySelectorAll(sel));
    const TEST = document.documentElement.classList.contains('is-test');
    const REDUCE = TEST || matchMedia('(prefers-reduced-motion: reduce)').matches;
    const EXTRA_IC = {
      fridge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2"/><path d="M6 10h12M9 5.5v2M9 13v3"/></svg>',
      oven: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/><rect x="7" y="12" width="10" height="5" rx="1"/></svg>',
      cabinets: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M12 4v16M9.5 11v2M14.5 11v2"/></svg>'
    };

    /* ---------- state ---------- */
    const DEF = {
      service: '', qty: 0, rooms: 2, baths: 1, windows: 0, balconies: 0, carpet: 0, lawn: 0, fridge: false, oven: false, cabinets: false, heavy: false,
      property: 'flat', pets: 'no', access: 'home', repeat: 'once', day: '', slot: '',
      name: '', phone: '', email: '', contact: 'call', district: 'tbilisi', address: '', floor: '', lift: false, notes: '', consent: false
    };
    const s = Object.assign({}, DEF);
    const q = KR.stateFromQuery();
    const DRAFT = 'kr-book'; const EMAIL_RE = /^[a-z0-9](?:[a-z0-9._%+-]{0,62}[a-z0-9_-])?@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/i;
  const CONTACTS = ['call', 'wa', 'mail'];
  /* common providers: a near miss (gmial.com, gmail.co, mail.r) is answered with "did you mean …?" */
  const MAIL_FIX = { 'gmail.com': ['gmial.com', 'gmai.com', 'gmal.com', 'gamil.com', 'gnail.com', 'gmaill.com', 'gmail.co', 'gmail.cm', 'gmail.con', 'gmail.om', 'gmail.ru', 'gmail.ge', 'gmail', 'gmailcom', 'g.mail.com'],
    'yahoo.com': ['yaho.com', 'yahooo.com', 'yahoo.co', 'yahoo.con', 'yhoo.com'], 'hotmail.com': ['hotmal.com', 'hotmial.com', 'hotmail.co', 'hotmail.con', 'hotmai.com'],
    'outlook.com': ['outlok.com', 'outlook.co', 'outlook.con', 'outloo.com'], 'icloud.com': ['iclod.com', 'icloud.co', 'icoud.com', 'icloud.con'],
    'mail.ru': ['mail.r', 'mal.ru', 'mail.ry', 'mail.rv', 'maill.ru'], 'yandex.ru': ['yandex.r', 'yandeks.ru', 'yandx.ru', 'yadex.ru'] };
  /* clearly not a real inbox: placeholders and throwaway mail services */
  const MAIL_FAKE = /^(example\.(com|org|net)|test\.(com|ru|ge)|email\.com|mail\.com\.com|domain\.com|asd\.com|qwe\.com|mailinator\.com|guerrillamail\.com|10minutemail\.com|tempmail\.com|temp-mail\.org|yopmail\.com|trashmail\.com|sharklasers\.com|getnada\.com|dispostable\.com)$/i;
  /* big mail providers pass at once; any other domain is looked up live (does it exist and accept mail?) */
  const MAIL_OK = /^(gmail\.com|googlemail\.com|yahoo\.(com|co\.uk|de|fr|it|es)|ymail\.com|rocketmail\.com|outlook\.(com|de|fr|es)|hotmail\.(com|co\.uk|de|fr|it|es)|live\.(com|ru|co\.uk)|msn\.com|icloud\.com|me\.com|mac\.com|mail\.ru|inbox\.ru|list\.ru|bk\.ru|internet\.ru|yandex\.(ru|com|by|kz|ua)|ya\.ru|rambler\.ru|proton\.me|protonmail\.com|pm\.me|aol\.com|gmx\.(com|de|net)|zoho\.com|mail\.com|ukr\.net|tut\.by|posta\.ge)$/i;
  const MX = {};
  const mxCheck = dom => {
    if (TEST || !dom || MAIL_OK.test(dom) || dom in MX) return Promise.resolve();
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 3500);
    return fetch('https://cloudflare-dns.com/dns-query?name=' + encodeURIComponent(dom) + '&type=MX', { headers: { accept: 'application/dns-json' }, signal: ctl.signal })
      .then(r => r.json()).then(j => { MX[dom] = j.Status === 0 && (j.Answer || []).some(a => a.type === 15 && !/^0\s+\.?$/.test(String(a.data).trim())); })
      .catch(() => { /* offline or lookup blocked: never stop a real customer because of it */ }).finally(() => clearTimeout(tm));
  };
  const mailDomain = v => { v = String(v).trim().toLowerCase(); const at = v.lastIndexOf('@'); return at > 0 ? v.slice(at + 1) : ''; };
  const emailCheck = v => {
    v = String(v).trim().toLowerCase();
    if (!v) return { key: 'err.required' };
    if (v.indexOf('@') < 0) return { key: 'err.emailAt' };
    if (!EMAIL_RE.test(v) || /\.\./.test(v)) return { key: 'err.email' };
    const at = v.lastIndexOf('@'), user = v.slice(0, at), dom = v.slice(at + 1);
    for (const good in MAIL_FIX) if (MAIL_FIX[good].indexOf(dom) >= 0) return { key: 'err.emailTypo', vars: { s: user + '@' + good } };
    if (MAIL_FAKE.test(dom) || /^(test|asd|qwe|aaa|xxx|abc|fake|no|none)$/.test(user) && /^(gmail|mail|yahoo|test)\./.test(dom)) return { key: 'err.emailFake' };
    if (MX[dom] === false) return { key: 'err.emailDomain' };
    return null;
  };
    const readDraft = () => { try { return JSON.parse(sessionStorage.getItem(DRAFT) || 'null'); } catch (e) { return null; } };
    const saveDraft = () => { if (sent) return; try { const d = Object.assign({}, s); delete d.consent; sessionStorage.setItem(DRAFT, JSON.stringify(d)); } catch (e) { /* private mode */ } };
    const draft = !q.service && !TEST && readDraft();
    if (draft) Object.keys(DEF).forEach(k => { if (k !== 'consent' && draft[k] != null && typeof draft[k] === typeof DEF[k]) s[k] = draft[k]; });
  if (CONTACTS.indexOf(s.contact) < 0) s.contact = 'call';
  document.addEventListener('change', e => { if (e.target && e.target.id === 'b-email') { const dom = mailDomain(e.target.value); mxCheck(dom).then(() => { if (MX[dom] === false && mailDomain(e.target.value) === dom) KR.setErr(e.target, 'err.emailDomain'); }); } });
    if (q.service) Object.assign(s, {
      service: q.service, qty: q.qty || 0, rooms: q.rooms || DEF.rooms, baths: q.baths || DEF.baths,
      windows: q.windows || 0, balconies: q.balconies || 0, carpet: q.carpet || 0, lawn: q.lawn || 0, fridge: !!q.fridge, oven: !!q.oven, cabinets: !!q.cabinets, heavy: !!q.heavy, repeat: q.repeat || 'once'
    });
    if (q.property) s.property = q.property;
    /* the place and the service must fit together: an office gets office cleaning, a flat has no lawn */
    const PLACES = KR.placeKinds || ['flat', 'house', 'office'];
    if (PLACES.indexOf(s.property) < 0) s.property = 'flat';
    function fitService(byPlace) {
      if (!s.service) return;
      if (s.property === 'office' && s.service === 'apartment') s.service = 'commercial';
      else if (s.property !== 'office' && s.service === 'commercial') s.service = 'apartment';
      else if (!KR.forPlace(s.service, s.property)) { if (byPlace) s.service = ''; else s.property = KR.services[s.service].places[0]; }
    }
    fitService();
    if (s.property === 'flat') s.lawn = 0;
    const PIC = {
      flat: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="1"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M11 21v-3h2v3"/></svg>',
      house: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/><path d="M16 6V3.5h2V8"/></svg>',
      office: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18M5 21V8h14v13"/><path d="M5 8l7-4 7 4"/><path d="M8 11h2M14 11h2M8 15h2M14 15h2M11 21v-3h2v3"/></svg>'
    };
    const svc = () => KR.services[s.service];
    const unit = () => svc() ? svc().unit : 'm2';
    const isM2 = () => !svc() || !!svc().extras;
    if (s.service && !s.qty) s.qty = KR.qty[unit()].def;
    let step = s.service ? 2 : 1, maxStep = step, sent = false;

    /* ---------- dates & time slots ---------- */
    const pad = n => String(n).padStart(2, '0');
    const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const now0 = new Date();
    const DAYS = Array.from({ length: 30 }, (_, i) => new Date(now0.getFullYear(), now0.getMonth(), now0.getDate() + i));
    const GROUPS = Object.keys(KR.slots);
    const groupOf = sl => GROUPS.find(g => KR.slots[g].indexOf(sl) >= 0);
    const extraOf = sl => { const g = groupOf(sl); return g === 'night' ? 'night' : (g === 'early' || g === 'evening') ? 'off' : ''; };
    /* start time as a real date: 00:00–06:00 belong to the night after the chosen day */
    const startOf = (day, sl) => { const [y, m, d] = day.split('-').map(Number), [hh, mm] = sl.split(':').map(Number); const dt = new Date(y, m - 1, d, hh, mm); if (hh < 7) dt.setDate(dt.getDate() + 1); return dt; };
    const slotOK = (day, sl) => startOf(day, sl).getTime() >= Date.now() + (groupOf(sl) === 'night' ? (KR.nightLeadHours || KR.leadHours) : KR.leadHours) * 36e5;
    const dayOK = day => day && KR.slots && GROUPS.some(g => KR.slots[g].some(sl => slotOK(day, sl)));
    if (s.day && (!dayOK(s.day) || (s.slot && !slotOK(s.day, s.slot)))) { s.day = ''; s.slot = ''; }
    const pct = v => Math.round(v * 100);
    const badge = g => g === 'night' ? `+${pct(KR.nightHours)}%` : (g === 'early' || g === 'evening') ? `+${pct(KR.offHours)}%` : '';

    /* ---------- pricing ---------- */
    const est = () => s.service ? KR.estimate(Object.assign({}, s, { off: extraOf(s.slot) === 'off', night: extraOf(s.slot) === 'night' })) : null;
    const dur = () => s.service ? KR.duration(s) : null;
    const num = v => String(v).replace('.', KR.lang() === 'en' ? '.' : ',');
    const durText = d => d ? t('book.durVal', { a: num(d.from), b: num(d.to), n: d.team }) : '';
    const fmtStart = () => {
      if (!s.day) return '';
      const opts = { weekday: 'long', day: 'numeric', month: 'long' };
      if (!s.slot) { const [y, m, d] = s.day.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(KR.locale(), opts); }
      return startOf(s.day, s.slot).toLocaleDateString(KR.locale(), opts) + ', ' + s.slot;
    };

    /* ---------- markup helpers ---------- */
    const radio = (name, val, key, checked, extra = '') => `<label class="chip"><input type="radio" name="${name}" value="${val}"${checked ? ' checked' : ''}><span><b class="cl" data-i18n="${key}"></b>${extra}</span></label>`;
    const xStep = (k, icon, label, u) => `<div class="xcard" data-x="${k}"><span class="xcard__ic">${I[icon]}</span><span class="xcard__l" data-i18n="${label}"></span>
      <small class="xcard__p">+${KR.extras[{ window: 'windows', balcony: 'balcony', carpetM2: 'carpetM2', lawnM2: 'lawnM2' }[u]]} ₾ / <span data-i18n="u.${u}"></span></small>
      <div class="xcard__ctl" role="group"><button type="button" data-step="${k}" data-d="-1" data-i18n-attr="aria-label:a11y.minus">−</button><output data-out="${k}" aria-live="polite">${s[k] || 0}</output><button type="button" data-step="${k}" data-d="1" data-i18n-attr="aria-label:a11y.plus">+</button></div></div>`;
    const xToggle = k => `<label class="xcard xcard--t"><input type="checkbox" name="${k}"${s[k] ? ' checked' : ''}><span class="xcard__ic">${EXTRA_IC[k]}</span><span class="xcard__l" data-i18n="calc.ex.${k}"></span><small class="xcard__p">+${KR.extras[k]} ₾</small><span class="xcard__tick">${I.check}</span></label>`;

    host.innerHTML = `
      <div class="card book__main">
        <ol class="progress">${[1, 2, 3, 4, 5].map(n => `<li><button type="button" data-goto="${n}"><i>${n}</i><span data-i18n="book.s${n}"></span></button></li>`).join('')}</ol>
        <p class="step-count" data-count aria-live="polite"></p>
        <form novalidate data-form>
          <section class="bstep" data-s="1"><h2 tabindex="-1" data-i18n="book.q1"></h2>
            <fieldset class="place-pick"><legend class="calc__label" data-i18n="book.placeQ"></legend><div class="pp">${PLACES.map(k => `<label class="pp__o"><input type="radio" name="property" value="${k}"${s.property === k ? ' checked' : ''}><span>${PIC[k]}<b data-i18n="book.p.${k}"></b></span></label>`).join('')}</div></fieldset>
            <fieldset><legend class="sr" data-i18n="book.s1"></legend>
              <div class="svc-pick">${Object.keys(KR.services).map(k => `<label class="svc-opt" data-svc="${k}"><input type="radio" name="service" value="${k}"${k === s.service ? ' checked' : ''}><div><span class="svc-opt__art">${ART ? ART.get('svc-' + k) : I[KR.services[k].icon]}</span><span class="svc-opt__txt"><strong data-i18n="svc.${k}.name"></strong><small data-rate="${k}"></small></span><span class="svc-opt__tick">${I.check}</span></div></label>`).join('')}</div>
              <p class="field__err" role="alert"></p></fieldset>
          </section>

          <section class="bstep" data-s="2"><h2 tabindex="-1" data-i18n="book.q2"></h2>
            <div class="brow">
              <div class="field qty-field"><label for="b-qty" data-qlabel></label>
                <div class="qty"><button type="button" class="qty__b" data-qd="-1" data-i18n-attr="aria-label:a11y.minus">−</button><input class="input" id="b-qty" name="qty" type="number" inputmode="numeric" aria-describedby="e-qty"><button type="button" class="qty__b" data-qd="1" data-i18n-attr="aria-label:a11y.plus">+</button></div>
                <input type="range" class="range" data-range aria-hidden="true" tabindex="-1">
                <p class="field__err" id="e-qty" role="alert"></p></div>
            </div>
            <div class="steppers steppers--2" data-m2only>${KR.stepperHTML('b', 'rooms', 'book.rooms', s.rooms)}${KR.stepperHTML('b', 'baths', 'book.baths', s.baths)}</div>
            <fieldset><legend class="calc__label" data-i18n="calc.condition"></legend><div class="chips">${radio('heavy', 0, 'calc.cond.normal', !s.heavy)}${radio('heavy', 1, 'calc.cond.heavy', s.heavy)}</div></fieldset>
            <fieldset data-m2only><legend class="calc__label" data-i18n="calc.extras"></legend><p class="hint" data-i18n="book.extrasHint"></p>
              <div class="xgrid">${xStep('windows', 'window', 'calc.windows', 'window')}${xStep('balconies', 'balcony', 'calc.balconies', 'balcony')}${xStep('carpet', 'carpet', 'calc.carpet', 'carpetM2')}${xStep('lawn', 'leaf', 'calc.lawn', 'lawnM2')}${xToggle('fridge')}${xToggle('oven')}${xToggle('cabinets')}</div></fieldset>
            <fieldset data-regular><legend class="calc__label" data-i18n="book.repeat"></legend><div class="chips">${Object.keys(KR.repeat).map(k => radio('repeat', k, 'book.r.' + k, s.repeat === k, KR.repeat[k] ? `<em class="tag">−${pct(KR.repeat[k])}%</em>` : '')).join('')}</div></fieldset>
            <div class="brow brow--2">
              <fieldset><legend class="calc__label" data-i18n="book.pets"></legend><div class="chips">${radio('pets', 'no', 'book.no', s.pets === 'no')}${radio('pets', 'yes', 'book.yes', s.pets === 'yes')}</div></fieldset>
              <fieldset><legend class="calc__label" data-i18n="book.keys"></legend><div class="chips">${radio('access', 'home', 'book.k.home', s.access === 'home')}${radio('access', 'keys', 'book.k.keys', s.access === 'keys')}</div></fieldset>
            </div>
            <p class="note">${I.spray}<span data-i18n="book.supplies"></span></p>
          </section>

          <section class="bstep" data-s="3"><h2 tabindex="-1" data-i18n="book.q3"></h2>
            <fieldset class="field"><legend class="calc__label" data-i18n="book.pickDate"></legend>
              <div class="days-wrap"><button type="button" class="days-nav" data-days-nav="-1" data-i18n-attr="aria-label:a11y.prev">${I.left}</button><div class="days" data-days></div><button type="button" class="days-nav" data-days-nav="1" data-i18n-attr="aria-label:a11y.next">${I.arrow}</button></div>
              <p class="field__err" role="alert"></p></fieldset>
            <fieldset class="field"><legend class="calc__label" data-i18n="book.pickTime"></legend><div class="slots" data-slots></div><p class="field__err" role="alert"></p></fieldset>
            <div class="dur" data-dur hidden>${I.clock}<div><small data-i18n="book.dur"></small><strong data-dur-v></strong></div></div>
          </section>

          <section class="bstep" data-s="4"><h2 tabindex="-1" data-i18n="book.q4"></h2>
            <div class="form-grid">
              <div class="field"><label for="b-name" data-i18n="form.name"></label><input class="input" id="b-name" name="name" autocomplete="name" maxlength="80" required aria-required="true" aria-describedby="e-name"><p class="field__err" id="e-name" role="alert"></p></div>
              <div class="field"><label for="b-phone" data-i18n="form.phone"></label><div class="phone"><span class="phone__pre">+995</span><input class="input" id="b-phone" name="phone" type="tel" required aria-required="true" inputmode="tel" autocomplete="tel-national" placeholder="5XX XX XX XX" aria-describedby="e-phone"></div><p class="field__err" id="e-phone" role="alert"></p></div>
              <div class="field full"><label for="b-email" data-i18n="book.email"></label><input class="input" id="b-email" name="email" type="email" inputmode="email" autocomplete="email" maxlength="120" placeholder="name@example.com" required aria-required="true" aria-describedby="e-email h-email"><p class="hint" id="h-email" data-i18n="book.emailHint"></p><p class="field__err" id="e-email" role="alert"></p></div><fieldset class="full"><legend class="calc__label" data-i18n="book.contactVia"></legend><div class="chips">${CONTACTS.map(k => radio('contact', k, 'book.c.' + k, s.contact === k)).join('')}</div></fieldset>
              <div class="field"><label for="b-district" data-i18n="book.district"></label><select class="input" id="b-district" name="district" data-district></select></div>
              <div class="field"><label for="b-address" data-i18n="book.address"></label><input class="input" id="b-address" name="address" autocomplete="street-address" maxlength="200" required aria-required="true" data-i18n-attr="placeholder:book.addressPh" aria-describedby="e-address"><p class="field__err" id="e-address" role="alert"></p></div>
              <div class="field"><label for="b-floor" data-i18n="book.floor"></label><input class="input" id="b-floor" name="floor" inputmode="numeric" maxlength="3"></div>
              <div class="field field--end"><label class="chip"><input type="checkbox" name="lift"${s.lift ? ' checked' : ''}><span data-i18n="book.lift"></span></label></div>
              <div class="hp" aria-hidden="true"><label for="b-web">Website</label><input id="b-web" name="website" tabindex="-1" autocomplete="off"></div>
              <div class="field full"><label for="b-notes" data-i18n="book.notes"></label><textarea class="input" id="b-notes" name="notes" maxlength="1500" data-i18n-attr="placeholder:book.notesPh"></textarea></div>
              <div class="field full"><label class="check"><input type="checkbox" name="consent"><span><span data-i18n="form.consent"></span> <a href="legal.html#privacy" data-i18n="form.privacy"></a></span></label><p class="field__err" role="alert"></p></div>
            </div>
          </section>

          <section class="bstep" data-s="5"><h2 tabindex="-1" data-i18n="book.q5"></h2>
            <div class="review" data-review></div>
            <div class="sum__total sum__total--big"><span data-i18n="book.est"></span><strong><span data-total-full>0</span> ₾</strong></div>
            <p class="paynote">${I.wallet}<span data-i18n="book.payNote"></span></p>
          </section>

          <div class="book__nav"><button type="button" class="btn btn--ghost" data-back>${I.left}<span data-i18n="book.back"></span></button>
            <div class="book__navsum"><small data-i18n="book.est"></small><b><span data-total-m>0</span> ₾</b></div>
            <button type="submit" class="btn" data-next><span data-i18n="book.next"></span>${I.arrow}</button></div>
        </form>

        <div class="success" data-done hidden tabindex="-1">
          <div class="success__art">${ART ? ART.get('step-4') : ''}<span class="burst" aria-hidden="true">${Array.from({ length: 8 }, (_, i) => `<i style="--a:${i * 45}deg"></i>`).join('')}</span></div>
          <h2 class="h2" data-i18n="book.doneTitle"></h2>
          <p class="ref"><span data-i18n="book.ref"></span> <b data-ref></b></p><p class="done-mail" data-done-mail hidden></p>
          <ol class="next3">${[1, 2, 3].map(n => `<li><i>${n}</i><div><strong data-i18n="book.next${n}"></strong><span data-i18n="book.next${n}d"${n === 1 ? ' data-vars="m=replyMinutes"' : ''}></span></div></li>`).join('')}</ol>
          <div class="cta__btns"><a class="btn" data-wa data-done-wa>${I.wa}<span data-i18n="book.doneWa"></span></a><a class="btn btn--ghost" data-tel>${I.phone}<span data-i18n="book.doneCall"></span></a><button type="button" class="btn btn--ghost" data-ics>${I.cal}<span data-i18n="book.ics"></span></button></div>
          <a class="link-arrow" href="index.html"><span data-i18n="book.doneHome"></span>${I.arrow}</a>
        </div>
      </div>
      <aside class="book__aside"><div class="card bsum">
        <div class="bsum__art" data-sum-art></div>
        <p class="calc__label" data-i18n="book.summary"></p><ul class="sum" data-sum></ul>
        <div class="sum__total"><span data-i18n="book.est"></span><strong><span data-total>0</span> ₾</strong></div>
        <p class="bsum__dur" data-sum-dur hidden>${I.clock}<span></span></p>
        <ul class="bsum__trust"><li>${I.check}<span data-i18n="book.trust1"></span></li><li>${I.check}<span data-i18n="book.trust3"></span></li><li>${I.check}<span data-i18n="book.supplies"></span></li></ul>
      </div></aside>`;

    const form = $('[data-form]'), qty = $('#b-qty'), range = $('[data-range]'), phone = $('#b-phone');
    KR.maskPhone(phone);
    $('#b-name').value = s.name; phone.value = s.phone; $('#b-email').value = s.email; $('#b-address').value = s.address; $('#b-floor').value = s.floor; $('#b-notes').value = s.notes;

    /* ---------- renderers ---------- */
    function renderDistricts() {
      $('[data-district]').innerHTML = KR.areas.concat(['other']).map(a => `<option value="${a}"${a === s.district ? ' selected' : ''}>${esc(t('place.' + a))}</option>`).join('');
    }
    function syncQty() {
      const qd = KR.qty[unit()];
      $('[data-qlabel]').textContent = t('q.' + unit());
      qty.min = qd.min; qty.max = qd.hardMax; qty.step = 1;
      range.min = qd.min; range.max = qd.max; range.step = qd.step;
      if (s.qty) { qty.value = s.qty; range.value = Math.min(qd.max, s.qty); }
      range.style.setProperty('--p', ((Math.min(qd.max, s.qty) - qd.min) / (qd.max - qd.min) * 100).toFixed(1) + '%');
      $$('[data-m2only]').forEach(el => { el.hidden = !isM2(); });
      const reg = !!(KR.services[s.service] && KR.services[s.service].regular); $('[data-regular]').hidden = !reg; if (!reg && s.repeat !== 'once') { s.repeat = 'once'; const o = $('input[name=repeat][value=once]'); if (o) o.checked = true; }
      const off = s.property === 'office';
      [['#b-rooms-l', 'book.rooms'], ['#b-baths-l', 'book.baths']].forEach(([id, key]) => { const el = $(id); if (el) { el.dataset.i18n = key + (off ? '.office' : ''); el.textContent = t(el.dataset.i18n); } });
      const lw = $('[data-x="lawn"]'); if (lw) lw.hidden = s.property === 'flat';
      $$('.svc-opt').forEach(l => { l.hidden = !KR.forPlace(l.dataset.svc, s.property) || (s.property === 'office' ? l.dataset.svc === 'apartment' : l.dataset.svc === 'commercial'); });
    }
    function renderDays() {
      const box = $('[data-days]'), L = KR.locale();
      box.innerHTML = DAYS.map((d, i) => {
        const v = iso(d), ok = dayOK(v), tag = i === 0 ? t('book.today') : i === 1 ? t('book.tomorrow') : d.toLocaleDateString(L, { weekday: 'short' });
        return `<label class="day${ok ? '' : ' is-off'}"><input type="radio" name="day" value="${v}"${s.day === v ? ' checked' : ''}${ok ? '' : ' disabled'}><span><small>${esc(tag)}</small><b>${d.getDate()}</b><small>${esc(d.toLocaleDateString(L, { month: 'short' }))}</small></span></label>`;
      }).join('');
    }
    function renderSlots() {
      const box = $('[data-slots]');
      if (!s.day) { box.innerHTML = `<p class="hint">${esc(t('book.pickDayFirst'))}</p>`; return; }
      let any = false;
      box.innerHTML = GROUPS.map(g => {
        const list = KR.slots[g].map(sl => { const ok = slotOK(s.day, sl); if (ok) any = true; return `<label class="slot${ok ? '' : ' is-off'}"><input type="radio" name="slot" value="${sl}"${s.slot === sl ? ' checked' : ''}${ok ? '' : ' disabled'}><span>${sl}</span></label>`; }).join('');
        return `<div class="sgroup sgroup--${g}"><div class="sgroup__h"><span>${esc(t('book.g.' + g))}</span>${badge(g) ? `<em class="tag${g === 'night' ? ' tag--night' : ''}">${badge(g)}</em>` : ''}</div><div class="sgroup__list">${list}</div>${g === 'night' ? `<p class="hint">${esc(t('book.nightHint', { h: KR.nightLeadHours || KR.leadHours }))}</p>` : ''}</div>`;
      }).join('');
      if (!any) box.insertAdjacentHTML('afterbegin', `<p class="hint">${esc(t('book.noSlots'))}</p>`);
    }
    function rows(full) {
      const r = [];
      if (!s.service) return r;
      r.push([t('book.s1'), t('svc.' + s.service + '.name')]);
      r.push([t('book.property'), t('book.p.' + s.property)]);
      if (s.qty) r.push([t('q.' + unit()), s.qty]);
      if (isM2()) {
        const o = s.property === 'office' ? '.office' : '';
        r.push([t('book.rooms' + o) + ' / ' + t('book.baths' + o), s.rooms + ' / ' + s.baths]);
      }
      if (full || s.heavy) r.push([t('calc.condition'), t(s.heavy ? 'calc.cond.heavy' : 'calc.cond.normal')]);
      if (isM2()) {
        const x = [];
        if (s.windows) x.push(t('bd.windows', { n: s.windows })); if (s.balconies) x.push(t('bd.balcony', { n: s.balconies })); if (s.carpet) x.push(t('bd.carpet', { n: s.carpet })); if (s.lawn) x.push(t('bd.lawn', { n: s.lawn }));
        ['fridge', 'oven', 'cabinets'].forEach(k => { if (s[k]) x.push(t('calc.ex.' + k)); });
        if (full || x.length) r.push([t('calc.extras'), x.length ? x.join(', ') : t('book.none')]);
      }
      if (KR.services[s.service].regular && (full || s.repeat !== 'once')) r.push([t('book.repeat'), t('book.r.' + s.repeat)]);
      if (full) { r.push([t('book.pets'), t('book.' + s.pets)]); r.push([t('book.keys'), t('book.k.' + s.access)]); }
      return r;
    }
    function whenRows() { return s.day ? [[t('book.s3'), fmtStart()]].concat(dur() ? [[t('book.dur'), durText(dur())]] : []) : []; }
    function whoRows() {
      const addr = [t('place.' + s.district), s.address.trim()].filter(Boolean).join(', ') + (s.floor ? ' · ' + t('book.floor') + ' ' + s.floor : '') + (s.lift ? ' · ' + t('book.lift') : '');
      const r = [[t('form.name'), s.name.trim()], [t('form.phone'), '+995 ' + phone.value], [t('book.contactVia'), t('book.c.' + s.contact)], [t('book.address'), addr]]; if (s.email.trim()) r.splice(2, 0, [t('book.email'), s.email.trim()]);
      if (s.notes.trim()) r.push([t('book.notes'), s.notes.trim()]);
      return r;
    }
    const rowsHTML = r => r.map(x => `<li><span>${esc(x[0])}</span><span>${esc(x[1])}</span></li>`).join('');
    let artFor = null;
    function render() {
      const e = est(), total = e ? e.total : 0, d = dur();
      $('[data-sum]').innerHTML = s.service ? rowsHTML(rows(false).concat(s.day ? [[t('book.s3'), fmtStart()]] : [])) : '<li class="sum__empty">' + esc(t('book.sumEmpty')) + '</li>';
      host.classList.toggle('no-svc', !s.service);
      KR.countTo($('[data-total]'), total); KR.countTo($('[data-total-m]'), total);
      const sd = $('[data-sum-dur]'); sd.hidden = !d; if (d) $('span', sd).textContent = t('book.dur') + ': ' + durText(d);
      const dv = $('[data-dur]'); dv.hidden = !d; if (d) $('[data-dur-v]').textContent = durText(d);
      if (artFor !== s.service) { artFor = s.service; const a = $('[data-sum-art]'); a.innerHTML = s.service && ART ? ART.get('svc-' + s.service) : ''; a.hidden = !s.service; }
      $$('[data-x]').forEach(el => el.classList.toggle('is-on', (s[el.dataset.x] || 0) > 0));
      if (step === 5) {
        const blk = (title, n, r) => `<div class="rblock"><div class="rblock__h"><h3>${esc(title)}</h3><button type="button" class="link-btn" data-goto="${n}">${esc(t('book.edit'))}</button></div><ul class="sum">${rowsHTML(r)}</ul></div>`;
        $('[data-review]').innerHTML = blk(t('book.secSvc'), 2, rows(true)) + blk(t('book.secWhen'), 3, whenRows()) + blk(t('book.secWho'), 4, whoRows())
          + (e ? `<div class="rblock"><div class="rblock__h"><h3>${esc(t('book.secPrice'))}</h3></div><ul class="sum">${KR.bdHTML(e, s)}</ul></div>` : '');
        $('[data-total-full]').textContent = KR.fmt(total);
      }
      saveDraft();
    }
    let busy = false;
    function show(n, focus) {
      // animated hand-over: old step slides out while the page glides to the top of the form, then the new step slides in
      const cur = $('.bstep.is-cur');
      if (focus && !REDUCE && cur && +cur.dataset.s !== n) {
        if (busy) return; busy = true;
        cur.dataset.dir = n >= step ? 'f' : 'b'; cur.classList.add('is-out');
        KR.scrollTo(host, { duration: 0.35 });
        setTimeout(() => { cur.classList.remove('is-out'); busy = false; swap(n, true); }, 240);
        return;
      }
      swap(n, focus);
    }
    function swap(n, focus) {
      const dir = n >= step ? 1 : -1;
      step = n; maxStep = Math.max(maxStep, n); if (!sent && !TEST) { try { sessionStorage.setItem(DRAFT + '-step', String(n)); } catch (e) { /* private mode */ } }
      $$('.bstep').forEach(el => { const cur = +el.dataset.s === n; el.classList.toggle('is-cur', cur); if (cur) el.dataset.dir = dir > 0 ? 'f' : 'b'; });
      $$('.progress li').forEach((li, i) => {
        li.classList.toggle('is-done', i + 1 < n); li.classList.toggle('is-cur', i + 1 === n);
        const b = $('button', li); b.disabled = i + 1 > maxStep || i + 1 === n; b.setAttribute('aria-current', i + 1 === n ? 'step' : 'false');
      });
      host.style.setProperty('--prog', ((n - 1) / 4 * 100) + '%');
      $('[data-count]').textContent = t('book.stepOf', { n: n });
      $('[data-back]').style.visibility = n === 1 ? 'hidden' : 'visible';
      const editing = n < 5 && maxStep === 5; host.classList.toggle('is-editing', editing);
      const nx = $('[data-next] span'); const narrow = matchMedia('(max-width: 560px)').matches; nx.dataset.i18n = n === 5 ? (narrow ? 'book.submitShort' : 'book.submit') : editing ? (narrow ? 'book.toReviewShort' : 'book.toReview') : 'book.next'; nx.textContent = t(nx.dataset.i18n);
      $('[data-next]').classList.toggle('btn--go', n === 5);
      if (n === 3) { renderDays(); renderSlots(); }
      render();
      if (focus) { KR.scrollTo(host, { instant: true }); setTimeout(() => { const h = $(`.bstep[data-s="${n}"] h2`); if (h) h.focus({ preventScroll: true }); }, REDUCE ? 0 : 380); }
    }
    /* silent check of a step (no messages), used to skip steps that are still complete */
    function okStep(n) {
      if (n === 1) return !!s.service;
      if (n === 2) { const qd = KR.qty[unit()], v = parseInt(qty.value, 10); return v >= qd.min && v <= qd.hardMax; }
      if (n === 3) return !!s.day && dayOK(s.day) && !!s.slot && slotOK(s.day, s.slot);
      if (n === 4) return s.name.trim().length > 1 && KR.validPhone(phone.value) && !emailCheck(s.email) && s.address.trim().length > 2 && !!s.consent;
      return true;
    }
    /* go forward to `target`, stopping at the first step in between that a change made incomplete */
    function jumpTo(target) {
      let k = step + 1;
      while (k < target && okStep(k)) k++;
      const back = k === 5 && maxStep === 5;
      show(k, true);
      if (k < target) setTimeout(() => validate(k), REDUCE ? 0 : 650);
      else if (back) setTimeout(() => { KR.toast(t('book.updated')); const b = $('[data-review]'); if (b && !REDUCE) { b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash'); } }, REDUCE ? 0 : 420);
    }
    function validate(n) {
      let first = null;
      const chk = (ok, inp, key, vars) => { if (!inp) return; KR.setErr(inp, ok ? null : key, vars); if (!ok && !first) first = inp; };
      if (n === 1) chk(!!s.service, $('input[name=service]'), 'err.choose');
      if (n === 2) { const qd = KR.qty[unit()], v = parseInt(qty.value, 10); chk(v >= qd.min && v <= qd.hardMax, qty, 'err.qty', { min: qd.min, max: qd.hardMax }); }
      if (n === 3) {
        const dOK = !!s.day && dayOK(s.day);
        chk(dOK, $('input[name=day]:checked') || $('input[name=day]:not([disabled])'), 'err.day');
        if (dOK) chk(!!s.slot && slotOK(s.day, s.slot), $('input[name=slot]:checked') || $('input[name=slot]:not([disabled])'), 'err.slot');
      }
      if (n === 4) {
        chk(s.name.trim().length > 1, $('#b-name'), 'err.required');
        chk(KR.validPhone(phone.value), phone, 'err.phone');
        { const ep = emailCheck(s.email); chk(!ep, $('#b-email'), ep && ep.key, ep && ep.vars); } chk(s.address.trim().length > 2, $('#b-address'), 'err.required');
        chk(s.consent, $('input[name=consent]'), 'err.consent');
      }
      if (first) { first.focus({ preventScroll: true }); const card = first.closest('.field, fieldset'); const r = (card || first).getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 90) KR.scrollTo(card || first); if (card && !REDUCE) { card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); } }
      return !first;
    }

    /* ---------- finishing ---------- */
    let ref = '';
    function waText() {
      const e = est();
      return [t('wa.booking') + ' · Kriala Group' + (ref ? ' · ' + ref : '')]
        .concat(rows(true).concat(whenRows(), whoRows()).map(r => r[0] + ': ' + r[1]), [t('book.est') + ': ~' + KR.fmt(e.total) + ' ₾']).join('\n');
    }
    function ics() {
      const st = startOf(s.day, s.slot), d = dur(), en = new Date(st.getTime() + (d ? d.to : 3) * 36e5);
      const f = x => `${x.getFullYear()}${pad(x.getMonth() + 1)}${pad(x.getDate())}T${pad(x.getHours())}${pad(x.getMinutes())}00`;
      const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kriala Group//Booking//EN', 'BEGIN:VEVENT', 'UID:' + ref + '@krialagroup.online',
        'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(st), 'DTEND:' + f(en), 'SUMMARY:' + t('book.icsTitle'),
        'LOCATION:' + [t('place.' + s.district), s.address.trim()].filter(Boolean).join(', ').replace(/[,;]/g, m => '\\' + m),
        'DESCRIPTION:' + (t('svc.' + s.service + '.name') + ' · ' + ref).replace(/[,;]/g, m => '\\' + m), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar' })); a.download = 'kriala-' + ref + '.ics';
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    }
    /* sending failed (usually no internet): a friendly card with retry and a ready WhatsApp message */
    function netErr(on) {
      let box = $('[data-neterr]');
      if (!on) { if (box) box.remove(); return; }
      if (!box) {
        $('.book__nav').insertAdjacentHTML('beforebegin', `<div class="neterr" data-neterr role="alert"><div class="neterr__art">${ART ? ART.get('offline') : ''}</div><div><strong data-i18n="err.netTitle">${esc(t('err.netTitle'))}</strong><p data-i18n="err.netText">${esc(t('err.netText'))}</p>
          <div class="neterr__btns"><button type="button" class="btn btn--sm" data-retry>${I.arrow}<span data-i18n="err.retry">${esc(t('err.retry'))}</span></button><a class="btn btn--sm btn--ghost" data-wa data-neterr-wa>${I.wa}<span>WhatsApp</span></a></div></div></div>`);
        box = $('[data-neterr]');
        $('[data-retry]', box).addEventListener('click', () => { netErr(false); send(); });
      }
      $('[data-neterr-wa]', box).dataset.waText = waText(); KR.contactLinks(box);
      if (!REDUCE) { box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); }
      const r = box.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 90) KR.scrollTo(box);
    }
    async function send() {
      const btn = $('[data-next]'), lbl = $('span', btn);
      if (navigator.onLine === false && !TEST) { netErr(true); return; }
      netErr(false);
      btn.disabled = true; lbl.textContent = t('form.sending'); btn.classList.add('is-busy');
      const e = est();
      if (!ref) ref = 'KG-' + String(Date.now()).slice(-6); // one number per booking, so a retry can never create a duplicate row
      try {
        const res = await KR.submit({
          type: 'booking', ref: ref, service: s.service, qty: s.qty, unit: unit(), rooms: s.rooms, baths: s.baths, heavy: s.heavy,
          windows: s.windows, balconies: s.balconies, carpet: s.carpet, lawn: s.lawn, fridge: s.fridge, oven: s.oven, cabinets: s.cabinets,
          property: s.property, repeat: s.repeat, pets: s.pets, access: s.access,
          date: s.day, slot: s.slot, start: startOf(s.day, s.slot).toISOString(),
          name: s.name.trim(), phone: '+995' + KR.phoneDigits(phone.value), email: s.email.trim().toLowerCase().slice(0, 120), contact: s.contact, district: s.district, address: s.address.trim(), floor: s.floor.trim(), lift: s.lift,
          notes: s.notes.trim().slice(0, 1500), estimate: e.total, hp: (form.elements.website || {}).value || ''
        });
        KR.track('Lead', { form: 'booking', service: s.service, value: e.total, currency: 'GEL' }); sent = true;
        try { sessionStorage.removeItem(DRAFT); sessionStorage.removeItem(DRAFT + '-step'); } catch (er) { /* ignore */ }
        form.hidden = true; $('.progress').hidden = true; $('[data-count]').hidden = true;
        const done = $('[data-done]'); done.hidden = false; host.classList.add('is-done');
        $('[data-ref]').textContent = ref; const dm = $('[data-done-mail]'); if (dm) { dm.hidden = !s.email.trim(); dm.textContent = t('book.doneMail', { e: s.email.trim() }); }
        $('[data-done-wa]').dataset.waText = waText(); KR.contactLinks(done);
        KR.scrollTo(host, { instant: true }); setTimeout(() => done.focus({ preventScroll: true }), 300);
      } catch (err) { netErr(true); }
      finally { btn.disabled = false; btn.classList.remove('is-busy'); lbl.textContent = t(lbl.dataset.i18n || 'book.submit'); }
    }

    /* ---------- events ---------- */
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (step === 4) { const dom = mailDomain(s.email); if (!TEST && dom && !MAIL_OK.test(dom) && !(dom in MX)) await mxCheck(dom); } // only waits for unknown domains
      if (!validate(step)) return;
      if (step === 5) send(); else if (maxStep === 5) jumpTo(5); else show(step + 1, true);
    });
    $('[data-back]').addEventListener('click', () => { if (step > 1) show(step - 1, true); });
    host.addEventListener('click', e => {
      const g = e.target.closest('[data-goto]'); if (g && !g.disabled) { const n = +g.dataset.goto; if (n < step) show(n, true); else if (n <= maxStep && validate(step)) jumpTo(n); return; }
      if (e.target.closest('[data-ics]')) { ics(); return; }
      const nav = e.target.closest('[data-days-nav]'); if (nav) { const box = $('[data-days]'); box.scrollBy({ left: +nav.dataset.daysNav * box.clientWidth * .8, behavior: REDUCE ? 'auto' : 'smooth' }); return; }
      const qd = e.target.closest('[data-qd]');
      if (qd) { const d = KR.qty[unit()]; s.qty = Math.min(d.hardMax, Math.max(d.min, (parseInt(qty.value, 10) || d.def) + d.step * +qd.dataset.qd)); KR.setErr(qty, null); syncQty(); render(); return; }
      const b = e.target.closest('[data-step]'); if (!b) return;
      const k = b.dataset.step, [mn, mx, st] = KR.STEP_LIMITS[k];
      s[k] = Math.min(mx, Math.max(mn, (s[k] || 0) + st * +b.dataset.d));
      $(`[data-out="${k}"]`).textContent = s[k]; render();
    });
    form.addEventListener('change', e => {
      const x = e.target, n = x.name;
      if (n === 'service') {
        const old = unit(); s.service = x.value; fitService(); if (unit() !== old || !s.qty) s.qty = KR.qty[unit()].def; syncQty(); KR.setErr(x, null);
        if (step === 1) { if (REDUCE) show(2, true); else setTimeout(() => { if (step === 1) show(2, true); }, 420); }
      }
      else if (n === 'heavy') s.heavy = x.value === '1';
      else if (n === 'property') {
        s.property = x.value; const old = unit(), had = s.service; fitService(true); if (s.property === 'flat') { s.lawn = 0; const o = $('[data-out="lawn"]'); if (o) o.textContent = 0; }
        if (had !== s.service) { $$('input[name=service]').forEach(r => { r.checked = r.value === s.service; }); if (s.service && unit() !== old) s.qty = KR.qty[unit()].def; }
        syncQty();
      }
      else if (['repeat', 'pets', 'access', 'contact'].indexOf(n) >= 0) s[n] = x.value;
      else if (n === 'day') { s.day = x.value; if (s.slot && !slotOK(s.day, s.slot)) s.slot = ''; KR.setErr(x, null); renderSlots(); }
      else if (n === 'slot') { s.slot = x.value; KR.setErr(x, null); }
      else if (n === 'district') s.district = x.value;
      else if (n === 'consent') { s.consent = x.checked; if (x.checked) KR.setErr(x, null); }
      else if (n === 'lift' || ['fridge', 'oven', 'cabinets'].indexOf(n) >= 0) s[n] = x.checked;
      render();
    });
    form.addEventListener('input', e => {
      const x = e.target, n = x.name;
      if (n === 'qty') { const qd = KR.qty[unit()], v = parseInt(x.value, 10); if (v >= qd.min && v <= qd.hardMax) { s.qty = v; KR.setErr(x, null); range.value = Math.min(qd.max, v); range.style.setProperty('--p', ((Math.min(qd.max, v) - qd.min) / (qd.max - qd.min) * 100).toFixed(1) + '%'); } }
      else if (x === range) { s.qty = +range.value; KR.setErr(qty, null); syncQty(); }
      else if (['name', 'address', 'notes', 'floor', 'email'].indexOf(n) >= 0) s[n] = x.value;
      else if (n === 'phone') s.phone = x.value;
      if (x.getAttribute('aria-invalid') && n !== 'qty' && n !== 'phone' && x.value.trim().length > 1) KR.setErr(x, null);
      if (n === 'phone' && KR.validPhone(x.value)) KR.setErr(x, null);
      render();
    });
    phone.addEventListener('blur', () => { if (phone.value && !KR.validPhone(phone.value)) KR.setErr(phone, 'err.phone'); });

    /* a refresh in the middle brings the customer back to the step they were on (as far as the saved answers allow) */
    if (draft && draft.service) { const was = +((() => { try { return sessionStorage.getItem(DRAFT + '-step'); } catch (e) { return 0; } })() || 0); if (was >= 3) { step = (was >= 4 && s.day && s.slot && slotOK(s.day, s.slot)) ? 4 : 3; maxStep = step; } }
    renderDistricts(); syncQty(); show(step, false);
    if (draft && draft.service) setTimeout(() => KR.toast(t('book.draft')), 900);

    /* automated walk-through: booking.html?test=1&flow=1 (or flow=2 to stop on the review step) */
    const flow = (location.search.match(/[?&]flow=(\d)/) || [])[1];
    if (TEST && flow) (() => {
      const fail = m => KR.report('FLOW: ' + m);
      const next = () => form.dispatchEvent(new Event('submit', { cancelable: true }));
      const errShown = sel => { const el = $(sel); const f = el && el.closest('.field, fieldset'); return !!(f && $('.field__err', f) && $('.field__err', f).textContent); };
      const setVal = (el, v, ev) => { el.value = v; el.dispatchEvent(new Event(ev || 'input', { bubbles: true })); };
      const pick = el => { if (!el) { fail('missing control'); return; } el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); };
      next(); if (step !== 1 || !errShown('input[name=service]')) fail('step 1 accepted no service');
      pick($('input[name=property][value=office]'));
      if (!$('.svc-opt[data-svc=apartment]').hidden || $('.svc-opt[data-svc=commercial]').hidden) fail('office filter shows the wrong services');
      pick($('input[name=property][value=flat]'));
      if (!$('.svc-opt[data-svc=lawn]').hidden || $('.svc-opt[data-svc=apartment]').hidden) fail('flat filter shows the wrong services');
      pick($('input[name=service][value=apartment]')); if (step !== 2) fail('did not auto-advance to step 2');
      setVal(qty, '3'); next(); if (step !== 2 || !errShown('#b-qty')) fail('qty 3 accepted');
      setVal(qty, '80'); $('[data-step="windows"][data-d="1"]').click(); $('[data-step="windows"][data-d="1"]').click(); pick($('input[name=oven]'));
      next(); if (step !== 3) fail('did not reach step 3');
      next(); if (step !== 3 || !errShown('input[name=day]')) fail('no day accepted');
      pick($(`input[name=day][value="${iso(DAYS[1])}"]`)); next(); if (step !== 3 || !errShown('input[name=slot]')) fail('no time accepted');
      pick($('input[name=slot][value="23:00"]')); if (!est().lines.some(l => l.k === 'night')) fail('night surcharge missing');
      pick($('input[name=slot][value="19:00"]')); next(); if (step !== 4) fail('did not reach step 4');
      setVal($('#b-name'), 'Test'); setVal(phone, '12345'); setVal($('#b-address'), 'Vake, Chavchavadze 1');
      next(); if (step !== 4 || !errShown('#b-phone') || !errShown('#b-email') || !errShown('input[name=consent]')) fail('bad phone / no email / no consent accepted');
      setVal($('#b-email'), 'test@'); next(); if (step !== 4 || !errShown('#b-email')) fail('bad email accepted');
      setVal($('#b-email'), 'nino.gmail.com'); next(); if (step !== 4 || !errShown('#b-email')) fail('email without @ accepted');
      setVal($('#b-email'), 'nino@gmial.com'); next(); if (step !== 4 || !/nino@gmail\.com/.test($('#e-email').textContent)) fail('typo gmial.com not caught');
      setVal($('#b-email'), 'nino@mailinator.com'); next(); if (step !== 4 || !errShown('#b-email')) fail('throwaway email accepted');
      setVal(phone, '555555555'); next(); if (step !== 4 || !errShown('#b-phone')) fail('fake phone 555 55 55 55 accepted');
      setVal(phone, '522123456'); next(); if (step !== 4 || !errShown('#b-phone')) fail('unused prefix 522 accepted');
      setVal(phone, '577123456'); if (!KR.validPhone(phone.value)) fail('real prefix 577 refused');
      setVal(phone, '599123456'); setVal($('#b-email'), 'nino@gmail.com');
      if ($$('input[name=contact]').map(i => i.value).join() !== 'call,wa,mail') fail('contact options: ' + $$('input[name=contact]').map(i => i.value).join());
      setVal(phone, '599123456'); if (phone.value !== '599 12 34 56') fail('phone mask gave "' + phone.value + '"');
      pick($('input[name=consent]')); next(); if (step !== 5) fail('did not reach step 5');
      const e = est(), expect = Math.ceil((80 * 5 + 2 * KR.extras.windows + KR.extras.oven) * (1 + KR.offHours) / KR.roundTo) * KR.roundTo;
      if (e.total !== expect) fail('price ' + e.total + ' expected ' + expect);
      if ($$('.rblock').length !== 4) fail('review blocks: ' + $$('.rblock').length);
      // edit from the review: change one thing, one press brings you straight back to the review
      $('[data-review] [data-goto="2"]').click(); if (step !== 2) fail('edit did not open step 2');
      if ($('[data-next] span').dataset.i18n.indexOf('book.toReview') !== 0) fail('edit button label not "back to review"');
      setVal(qty, '90'); next(); if (step !== 5) fail('after edit did not return to review (step ' + step + ')');
      $('[data-review] [data-goto="3"]').click(); pick($('input[name=slot][value="12:00"]')); next(); if (step !== 5) fail('time edit did not return to review');
      $('[data-review] [data-goto="2"]').click(); setVal(qty, '3'); next(); if (step !== 2 || !errShown('#b-qty')) fail('bad edit accepted');
      setVal(qty, '80'); next(); if (step !== 5) fail('fixed edit did not return to review');
      $('[data-review] [data-goto="3"]').click(); pick($('input[name=slot][value="19:00"]')); $('.progress [data-goto="5"]').click(); if (step !== 5) fail('progress jump to review failed');
      if (est().total !== expect) fail('price after edits ' + est().total + ' expected ' + expect);
      if (flow === '1') send().then(() => { if ($('[data-done]').hidden) fail('thank-you screen not shown'); else { const wa = $('[data-done-wa]').dataset.waText || ''; if (!/80/.test(wa) || !/KG-/.test(wa)) fail('WhatsApp text missing details'); } });
    })();
    KR.onLang(() => { renderDistricts(); syncQty(); if (step === 3) { renderDays(); renderSlots(); } });
    document.addEventListener('kr:lang', () => {
      if (!sent) show(step, false); else { $('[data-done-wa]').dataset.waText = waText(); KR.contactLinks($('[data-done]')); }
    });
  }
})();
