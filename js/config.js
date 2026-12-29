/* Kriala Group: business settings.
   Everything marked TODO is a placeholder until the client confirms it.
   Prices here drive the calculator, the pricing table and the booking form. */
window.KR = {
  contact: {
    phoneDisplay: '+995 511 44 00 91',  // company phone, shown on the site
    phoneLink: '+995511440091',         // tel: link (empty = shows "coming soon")
    whatsapp: '995511440091',           // digits only
    messenger: 'krialagroup',           // Facebook page username, opens m.me/<name>
    email: 'info@krialagroup.online',   // business inbox (Cloudflare Email Routing -> owner's Gmail)
    facebook: 'https://www.facebook.com/krialagroup',
    instagram: 'https://www.instagram.com/krialagroup',
    instagramDm: 'https://ig.me/m/krialagroup' // opens a direct message on Instagram
  },
  siteUrl: 'https://krialagroup.online',    // domain bought on GoDaddy
  /* Georgian mobile prefixes (5XX) that really exist — keep in step with MOBILE_PREFIXES in docs/leads-apps-script.gs */
  mobilePrefixes: ['511', '514', '551', '555', '557', '558', '559', '568', '570', '571', '574', '577', '578', '579', '591', '592', '593', '595', '596', '597', '598', '599'],
  replyMinutes: 30,                     // TODO confirm the team can really reply this fast
  guaranteeHours: 48,                   // TODO confirm guarantee window
  cancelHours: 24,                      // TODO confirm free-cancellation window

  formEndpoint: 'https://script.google.com/macros/s/AKfycbxjdfd65l57Cs87Qc4rEBoHWQqrU5HrL5Ycjb8Y6xFSRM_DmT7WDJcGOYfwxy1IXuuAhw/exec',  // Google Apps Script web-app URL (see docs/SETUP.md). Empty = not sent
  pixelId: '',       // Facebook Pixel ID, loads only after cookie consent

  /* unit: m2 = per square metre, window = per window, balcony = per balcony, carpetM2 = per m² of carpet
     rate and min (minimum order) in GEL.  Confirmed by client: renovation 10/m², apartment 5/m². Others TODO. */
  services: {
    renovation: { unit: 'm2', rate: 10, min: 300, extras: true, icon: 'roller' },
    apartment:  { unit: 'm2', rate: 5,  min: 150, extras: true, regular: true, icon: 'home', places: ['flat', 'house'] },
    commercial: { unit: 'm2', rate: 4,  min: 250, extras: true, regular: true, icon: 'office', places: ['office'] },     // TODO price for offices / shops
    event:      { unit: 'm2', rate: 6,  min: 200, extras: true, icon: 'glass' },   // TODO
    windows:    { unit: 'window',   rate: 15, min: 60, icon: 'window' },          // TODO
    balcony:    { unit: 'balcony',  rate: 50, min: 50, icon: 'balcony' },         // TODO
    carpet:     { unit: 'carpetM2', rate: 8,  min: 60, icon: 'carpet' },          // TODO
    lawn:       { unit: 'lawnM2',   rate: 1,  min: 80, icon: 'leaf', places: ['house', 'office'] }  // TODO lawn mowing price
  },
  /* extras added to the m² services (GEL) */
  extras: { windows: 15, balcony: 50, carpetM2: 8, lawnM2: 1, fridge: 40, oven: 40, cabinets: 60 }, // TODO
  /* which places each service is offered for (no 'places' = everywhere) */
  placeKinds: ['flat', 'house', 'office'],
  heavy: 0.25,      // heavy dirt surcharge (TODO)
  offHours: 0.15,   // early morning (07–08) and evening (18–22) surcharge (TODO)
  nightHours: 0.30, // night start 23:00–06:00 surcharge (TODO)
  /* regular-cleaning discount, as a share of the price. Only for services marked regular: true (TODO: confirm with Saba) */
  repeat: { once: 0, weekly: 0.10, biweekly: 0.07, monthly: 0.05 },
  /* start times offered in the booking form, grouped. Night 00:00–06:00 = the night after the chosen day */
  slots: {
    early:   ['07:00', '08:00'],
    morning: ['09:00', '10:00', '11:00'],
    day:     ['12:00', '13:00', '14:00', '15:00', '16:00', '17:00'],
    evening: ['18:00', '19:00', '20:00', '21:00', '22:00'],
    night:   ['23:00', '00:00', '01:00', '02:00', '03:00', '04:00', '05:00', '06:00']
  },
  leadHours: 2,     // earliest booking = now + 2 hours
  nightLeadHours: 10, // night slots (23:00-06:00) need at least 10 hours notice, so the team can be arranged (TODO confirm)
  roundTo: 10,

  qty: {
    m2:       { min: 10, max: 400, step: 5, def: 60, hardMax: 2000 },
    window:   { min: 1,  max: 40,  step: 1, def: 6,  hardMax: 200 },
    balcony:  { min: 1,  max: 6,   step: 1, def: 1,  hardMax: 20 },
    carpetM2: { min: 2,  max: 100, step: 1, def: 12, hardMax: 500 },
    lawnM2:   { min: 20, max: 1500, step: 10, def: 100, hardMax: 20000 }
  },
  areas: ['tbilisi', 'mtskheta', 'kojori', 'jokhori', 'tabakhmela'],

  /* Real client reviews only. Empty = the reviews section stays hidden.
     Format: { name: 'Nino', district: 'Vake', service: 'renovation', text: { ka: '', en: '', ru: '' } } */
  reviews: []
};

/* price estimate, shared by the calculator and the booking form */
/* is a service offered for a kind of place? */
KR.forPlace = function (k, place) { const p = KR.services[k] && KR.services[k].places; return !p || !place || p.indexOf(place) >= 0; };

KR.estimate = function (s) {
  const svc = KR.services[s.service];
  if (!svc) return null;
  const lines = [];
  const qty = Math.max(0, Number(s.qty) || 0);
  let base = svc.rate * qty, minApplied = false;
  if (base < svc.min) { base = svc.min; minApplied = true; }
  lines.push({ k: 'base', amount: base, qty: qty, unit: svc.unit });
  let sum = base;
  if (svc.extras) {
    const X = KR.extras;
    const add = (k, amount, n) => { if (amount > 0) { lines.push({ k: k, amount: amount, n: n }); sum += amount; } };
    add('windows', (s.windows || 0) * X.windows, s.windows);
    add('balcony', (s.balconies || 0) * X.balcony, s.balconies);
    add('carpet', (s.carpet || 0) * X.carpetM2, s.carpet);
    add('lawn', (s.lawn || 0) * X.lawnM2, s.lawn);
    if (s.fridge) add('fridge', X.fridge);
    if (s.oven) add('oven', X.oven);
    if (s.cabinets) add('cabinets', X.cabinets);
  }
  if (s.heavy) { const a = sum * KR.heavy; lines.push({ k: 'heavy', amount: a }); sum += a; }
  if (s.off) { const a = sum * KR.offHours; lines.push({ k: 'off', amount: a }); sum += a; }
  if (s.night) { const a = sum * KR.nightHours; lines.push({ k: 'night', amount: a }); sum += a; }
  const rp = svc.regular && KR.repeat && KR.repeat[s.repeat]; // only regular cleaning can repeat
  if (rp) { const a = -sum * rp; lines.push({ k: 'repeat', amount: a }); sum += a; }
  const total = Math.ceil(sum / KR.roundTo) * KR.roundTo;
  return { total: total, lines: lines, minApplied: minApplied };
};

/* rough job length for the booking form: person-hours of work, split over a team (TODO: tune with real jobs) */
KR.duration = function (s) {
  const svc = KR.services[s.service];
  if (!svc) return null;
  const q = Math.max(0, Number(s.qty) || 0);
  let ph = ({ renovation: q / 6, apartment: q / 12, commercial: q / 14, event: q / 10, windows: q * 0.3, balcony: q * 0.75, carpet: q * 0.08, lawn: q / 120 })[s.service] || 0;
  if (svc.extras) ph += (s.windows || 0) * 0.3 + (s.balconies || 0) * 0.75 + (s.carpet || 0) * 0.08 + (s.lawn || 0) / 120 + (s.fridge ? 0.5 : 0) + (s.oven ? 0.75 : 0) + (s.cabinets ? 1 : 0);
  if (s.heavy) ph *= 1.25;
  ph = Math.max(1.5, ph);
  const team = Math.min(5, Math.max(1, Math.ceil(ph / 5)));
  const h = Math.max(1, Math.round(ph / team * 2) / 2);
  return { team: team, from: h, to: h + (h >= 4 ? 1.5 : 1) };
};