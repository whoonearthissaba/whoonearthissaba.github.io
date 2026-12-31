/* Kriala Group: hand-drawn illustrations.
   Every picture is "drawn" in two passes like a real illustration: a watercolour wash
   (slightly wobbly and offset) and a sepia ink outline on top, then a paper texture.
   All drawn in code for this site; nothing copied. */
(function () {
  const BASE = ((document.currentScript && document.currentScript.src) || '').replace(/js\/art\.js.*$/, '') ;
  const SPARK = 'M12 0c.9 7.2 4.8 11.1 12 12-7.2.9-11.1 4.8-12 12-.9-7.2-4.8-11.1-12-12C7.2 11.1 11.1 7.2 12 0z';
  const at = (k, v) => (v == null || v === '' || v === 0) ? '' : ` ${k}="${v}"`;
  const R = (x, y, w, h, f, rx = 0, c = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${at('rx', rx)} fill="${f}"${at('class', c)}/>`;
  const C = (cx, cy, r, f, c = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}"${at('class', c)}/>`;
  const E = (cx, cy, rx, ry, f, c = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}"${at('class', c)}/>`;
  const P = (d, f, c = '') => `<path d="${d}" fill="${f}"${at('class', c)}/>`;
  const L = (d, c = '') => `<path d="${d}" fill="none" class="ln${c ? ' ' + c : ''}"/>`;
  const G = (tr, inner) => `<g transform="${tr}">${inner}</g>`;
  const soft = inner => `<g class="soft">${inner}</g>`;
  const rnd = seed => { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
  const sparkle = (x, y, s, f = '#fff') => `<g transform="translate(${x - 12 * s} ${y - 12 * s}) scale(${s})"><path class="twinkle" fill="${f}" d="${SPARK}"/></g>`;
  const shine = (x, y, len = 40, w = 5) => `<path d="M${x} ${y + len}L${x + len} ${y}" stroke="#fff" stroke-opacity=".85" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  const stain = (cx, cy, rx, ry, op = .22, f = '#7A5C3E') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" opacity="${op}"/>`;
  const specks = (seed, n, x, y, w, h, f = '#6E5A44', big = 2.2) => { const r = rnd(seed); let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${(x + r() * w).toFixed(0)}" cy="${(y + r() * h).toFixed(0)}" r="${(.8 + r() * big).toFixed(1)}" fill="${f}" opacity="${(.25 + r() * .45).toFixed(2)}"/>`; return s; };
  const cobweb = (x, y, s = 1, flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})" stroke="#8D8A84" stroke-width="1.1" fill="none" opacity=".75"><path d="M0 0L-90 0M0 0L-80 36M0 0L-52 66M0 0L-18 88M0 0L0 96M-24 0Q-21 12-17 22Q-7 21 0 25M-48 0Q-45 22-38 42Q-15 44 0 50M-72 0Q-69 31-59 57Q-28 63 0 74"/></g>`;
  const smear = (d, op = .3) => `<path d="${d}" stroke="#8C7B5E" stroke-opacity="${op}" stroke-width="11" stroke-linecap="round" fill="none"/>`;
  const paper = (w, h, op = 1, clip = '') => `<rect width="${w}" height="${h}" fill="url(#kw-paper)" opacity="${op}" pointer-events="none"${clip ? ` clip-path="url(#${clip})"` : ''}/>`;

  /* the two-pass painter */
  function paint(bg, body, top = '', o = {}) {
    const wob = o.wob || 'kw-wob', line = o.line || 'kw-line', dx = o.dx == null ? 2.2 : o.dx, dy = o.dy == null ? 1.6 : o.dy;
    return (bg ? `<g class="bg">${bg}</g>` : '')
      + `<g class="wash" filter="url(#${wob})"><g transform="translate(${dx} ${dy})">${body}</g></g>`
      + `<g class="inkfill" filter="url(#${line})">${body}</g>` + (top ? `<g class="top">${top}</g>` : '');
  }
  const svg = (w, h, inner, o = {}) => `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="${o.par || 'xMidYMid slice'}" class="kw${o.cls ? ' ' + o.cls : ''}" aria-hidden="true" focusable="false">${inner}${o.noPaper ? '' : paper(w, h, o.paperOp || 1)}</svg>`;

  /* shared filters + patterns, injected once per page */
  function defs() {
    if (document.getElementById('kw-defs')) return;
    const f = (id, freq, scale, seed) => `<filter id="${id}" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" seed="${seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
    document.body.insertAdjacentHTML('afterbegin', `<svg id="kw-defs" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true" focusable="false"><defs>
      ${f('kw-wob', '.02', 5, 5)}${f('kw-wob-s', '.03', 2.6, 6)}${f('kw-wob-xs', '.05', 1.1, 7)}
      ${f('kw-line', '.045', 2.6, 11)}${f('kw-line-s', '.06', 1.5, 12)}${f('kw-line-xs', '.09', .8, 13)}
      <pattern id="kw-paper" width="600" height="600" patternUnits="userSpaceOnUse"><image href="${BASE}assets/tex-wash.svg" width="600" height="600"/></pattern>
      <pattern id="kw-tile" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#F7FAFA"/><path d="M0 .6H22M.6 0V22" stroke="#C9D8DC" stroke-width="1.2"/></pattern>
      <pattern id="kw-check" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="#F1E6D2"/><rect width="22" height="22" fill="#DCA987"/><rect x="22" y="22" width="22" height="22" fill="#DCA987"/></pattern>
      <pattern id="kw-check2" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#FFFFFF"/><rect width="20" height="20" fill="#CFE0EC"/><rect x="20" y="20" width="20" height="20" fill="#CFE0EC"/></pattern>
      <radialGradient id="kw-vig" cx="50%" cy="45%" r="75%"><stop offset=".45" stop-color="#3B2A1A" stop-opacity="0"/><stop offset="1" stop-color="#3B2A1A" stop-opacity=".7"/></radialGradient>
      <linearGradient id="kw-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE08A" stop-opacity=".55"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></linearGradient>
      <linearGradient id="kw-beam-n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC978" stop-opacity=".6"/><stop offset="1" stop-color="#FFB85C" stop-opacity="0"/></linearGradient>
      <radialGradient id="kw-lamp" r="50%"><stop offset="0" stop-color="#FFD98A" stop-opacity=".55"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient>
      <pattern id="kw-plank" width="120" height="26" patternUnits="userSpaceOnUse"><rect width="120" height="26" fill="#D6AE84"/><rect y="13" width="120" height="13" fill="#CFA67B"/><path d="M0 .5H120M0 13.5H120M40 0V13M100 13V26" stroke="#B88A5E" stroke-width="1"/></pattern>
    </defs></svg>`);
  }

  /* little reusable things */
  const plantLeaves = (x, y, s = 1, cols = ['#6E9F6E', '#5F9468', '#86B184']) => G(`translate(${x} ${y}) scale(${s})`,
    P('M0 0C-12-16-20-28-18-40C-4-34 2-20 0 0Z', cols[0]) + P('M0 0C8-18 18-26 28-28C26-14 14-4 0 0Z', cols[1]) + P('M0 0C-2-20 2-34 8-44C14-30 10-14 0 0Z', cols[2]));
  const pot = (x, y, w = 34, h = 24, f = '#D08A62') => P(`M${x - w / 2} ${y - h}h${w}l-${w * .12} ${h}h-${w * .76}Z`, f);
  const spray = (x, y, s = 1, f = '#9DBF9A') => G(`translate(${x} ${y}) scale(${s})`,
    P('M0 0v-46q0-8 8-8h14v54Z', f) + R(3, -66, 16, 12, '#3E4C57', 2) + P('M19 -62h12l-3 6h-9Z', '#3E4C57') + R(4, -34, 14, 14, '#FBF6EC', 2));
  const catSit = (x, y, s = 1, f = '#3F3A38') => G(`translate(${x} ${y}) scale(${s})`,
    E(0, -14, 13, 15, f) + C(-2, -34, 9, f) + P('M-10 -38l1-11 7 7Z', f) + P('M2 -41l6-9 2 11Z', f) + L('M12 -4q16 2 12-18'));

  /* dramatic layers for before / after: a gloomy, stuffy 'before' and a sunlit, fresh 'after' */
  const motes = (seed, n, x, y, w, h, f, cls) => { const r = rnd(seed); let s = ''; for (let i = 0; i < n; i++) s += `<circle class="${cls}" style="--d:${(r() * 4).toFixed(2)}s;--dx:${((r() - .5) * 30).toFixed(0)}px;--dy:${(-10 - r() * 26).toFixed(0)}px" cx="${(x + r() * w).toFixed(0)}" cy="${(y + r() * h).toFixed(0)}" r="${(1 + r() * 2.2).toFixed(1)}" fill="${f}"/>`; return s; };
  const stink = (x, y) => [0, 1, 2].map(i => `<path class="ba-stink" style="--d:${i * .7}s" d="M${x + i * 16} ${y}q-8-12 0-22t0-22 0-22" fill="none" stroke="#8EA36B" stroke-width="3.2" stroke-linecap="round" opacity=".75"/>`).join('');
  const fly = (x, y, d) => `<g class="ba-fly" style="--d:${d}s"><g transform="translate(${x} ${y})"><ellipse cx="-3" cy="-4" rx="4" ry="2.6" fill="#DDE6EE" opacity=".9"/><ellipse cx="3" cy="-4" rx="4" ry="2.6" fill="#DDE6EE" opacity=".9"/><circle r="2.8" fill="#2B2B2B"/></g></g>`;
  const dirtyFX = (seed, mess) => `<rect width="800" height="500" fill="url(#kw-vig)"/>` + motes(seed, 26, 40, 40, 720, 400, '#A89A86', 'ba-mote')
    + stink(mess[0], mess[1]) + fly(mess[0] + 40, mess[1] - 70, 0) + fly(mess[0] - 30, mess[1] - 50, 1.3);
  const cleanFX = (wx, wy, ww, wh, fy = 372) => {
    const bx = wx + ww * .15, ex = wx + ww;
    return `<path class="ba-beam" d="M${bx} ${wy + 6}L${ex} ${wy + 6}L${ex + 300} ${fy + 128}L${bx + 170} ${fy + 128}Z"/>`
      + `<ellipse class="ba-gloss" cx="${ex + 120}" cy="${fy + 70}" rx="150" ry="18" fill="#fff" opacity=".35"/>`
      + motes(wx + wy, 18, bx + 30, wy + wh * .5, ex - bx + 200, 300, '#FFE9A8', 'ba-glint')
      + `<path class="ba-air" d="M${ex + 30} ${wy + 40}q20-16 40 0t40 0M${ex + 44} ${wy + 70}q16-12 32 0t32 0" fill="none" stroke="#9CCBEA" stroke-width="3" stroke-linecap="round"/>`;
  };

  /* the moving bits (dust, sparkles, flies, smell, light beam) go into their own thin SVG on top.
     The big drawing underneath has heavy filters; with nothing moving inside it, the browser
     draws it once instead of on every animation frame. */
  const splitFx = s => {
    const fx = [];
    const take = m => { fx.push(m); return ''; };
    s = s.replace(/<g class="ba-fly"[^>]*><g [^>]*>(?:(?!<\/g>).)*<\/g><\/g>/g, take)
         .replace(/<g transform="[^"]*"><path class="twinkle"[^>]*\/><\/g>/g, take)
         .replace(/<(?:circle|path|ellipse) class="ba-[a-z]+"[^>]*\/>/g, take);
    if (!fx.length) return s;
    const head = s.match(/^<svg viewBox="([^"]+)" preserveAspectRatio="([^"]+)"/);
    if (!head) return s;
    return s + `<svg viewBox="${head[1]}" preserveAspectRatio="${head[2]}" class="kw-fx" aria-hidden="true" focusable="false">${fx.join('')}</svg>`;
  };

  /* The before / after picture is big and very detailed. Drawn live, the browser has to
     re-draw it while it scrolls into view, which made scrolling stutter. Instead it is drawn
     once into a plain image (same drawing, same colours) and only the moving bits stay live on top. */
  const IMG_CSS = '.wash *{stroke:none!important}.wash .ln{display:none}.wash{opacity:.55}'
    + '.inkfill *{stroke:#3B3029;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}'
    + '.inkfill .soft,.inkfill .soft *,.inkfill text{stroke:none}.inkfill .thin{stroke-width:.9}';
  const TONE = {
    before: '<feColorMatrix type="saturate" values=".85"/>',
    after: '<feColorMatrix type="saturate" values="1.12"/><feComponentTransfer><feFuncR type="linear" slope="1.03"/><feFuncG type="linear" slope="1.03"/><feFuncB type="linear" slope="1.03"/></feComponentTransfer>'
  };
  const WASH_URI = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><filter id="a" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".006 .009" numOctaves="4" seed="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .52  0 0 0 0 .4  0 0 0 0 .28  .55 0 0 0 -.2"/></filter><filter id="b" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="3" seed="9" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .4  0 0 0 0 .3  .45 0 0 0 -.19"/></filter><filter id="c" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" seed="5" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .36  0 0 0 0 .28  .6 0 0 0 -.25"/></filter><rect width="600" height="600" filter="url(#a)"/><rect width="600" height="600" filter="url(#b)"/><rect width="600" height="600" filter="url(#c)"/></svg>');
  const imgCache = {};
  const sceneImg = (k, dirty) => {
    const live = splitFx((SC[k] || SC.living)(dirty));
    const d = document.getElementById('kw-defs');
    if (!d || !window.Blob || !window.URL || !URL.createObjectURL) return live;
    const cut = live.indexOf('<svg viewBox', 5);
    const main = cut > 0 ? live.slice(0, cut) : live, fx = cut > 0 ? live.slice(cut) : '';
    const key = k + (dirty ? '-b' : '-a');
    if (!imgCache[key]) {
      const vb = (main.match(/viewBox="([^"]+)"/) || [, '0 0 800 500'])[1], wh = vb.split(' ');
      const inner = main.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
      const defsHtml = d.innerHTML.replace(/href="[^"]*tex-wash\.svg"/g, 'href="' + WASH_URI + '"');
      const doc = `<svg xmlns="http://www.w3.org/2000/svg" width="${wh[2]}" height="${wh[3]}" viewBox="${vb}"><style>${IMG_CSS}</style>${defsHtml}`
        + `<filter id="kw-tone" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">${TONE[dirty ? 'before' : 'after']}</filter>`
        + `<g filter="url(#kw-tone)">${inner}</g></svg>`;
      const svgUrl = URL.createObjectURL(new Blob([doc], { type: 'image/svg+xml' }));
      imgCache[key] = svgUrl;
      // then flatten it once into a bitmap: a bitmap scrolls as cheaply as a photo
      const im = new Image();
      im.onload = () => {
        try {
          const W = 2000, H = Math.round(W * wh[3] / wh[2]);
          const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
          cv.getContext('2d').drawImage(im, 0, 0, W, H);
          cv.toBlob(b => {
            if (!b) return;
            const png = URL.createObjectURL(b);
            imgCache[key] = png;
            document.querySelectorAll('img.kw-img').forEach(el => { if (el.getAttribute('src') === svgUrl) el.src = png; });
          }, 'image/png');
        } catch (e) { /* browser refused: keep the drawing image */ }
      };
      im.src = svgUrl;
    }
    return `<img class="kw-img" src="${imgCache[key]}" width="${(main.match(/viewBox="0 0 (\d+) (\d+)"/) || [, 800])[1]}" height="${(main.match(/viewBox="0 0 (\d+) (\d+)"/) || [, , 500])[2]}" alt="" decoding="async" draggable="false">` + fx;
  };

  /* the same drawings, pre-painted once into WebP by tools/render-scenes.mjs: phones just show a picture.
     The live moving bits (dust, sparkles) still come from the drawing code on top. */
  const sceneFile = (k, dirty) => {
    const live = splitFx((SC[k] || SC.living)(dirty));
    const cut = live.indexOf('<svg viewBox', 5), main = cut > 0 ? live.slice(0, cut) : live, fx = cut > 0 ? live.slice(cut) : '';
    const wh = (main.match(/viewBox="0 0 (\d+) (\d+)"/) || [, 800, 500]), base = '/assets/scenes/' + k + '-' + (dirty ? 'b' : 'a');
    return `<img class="kw-img" src="${base}-800.webp" srcset="${base}-800.webp 800w, ${base}-1600.webp 1600w" sizes="(max-width: 760px) 94vw, 860px" width="${wh[1]}" height="${wh[2]}" alt="" loading="lazy" decoding="async" draggable="false">` + fx;
  };
  /* ---------- before / after scenes (800x500) ---------- */
  const SC = {};
  SC.living = d => {
    const bg = R(0, 0, 800, 372, '#F3EADB') + R(0, 372, 800, 128, 'url(#kw-plank)') + R(0, 360, 800, 14, '#FBF6EC');
    let b = R(80, 60, 220, 250, '#F7F1E4', 4) + R(92, 72, 196, 226, '#CFE3F2', 2) + soft(C(132, 112, 16, '#F8DC8C'))
      + P('M92 252Q150 206 210 228T288 214V298H92Z', '#A9CBA1') + P('M92 274Q170 248 288 262V298H92Z', '#86B184')
      + R(236, 222, 5, 20, '#7A5A3E') + C(238, 214, 15, '#6E9F6E')
      + R(187, 72, 6, 226, '#F7F1E4') + R(92, 182, 196, 6, '#F7F1E4') + R(70, 306, 240, 12, '#EFE4CF', 3)
      + P('M56 48H102Q92 180 110 332H56Z', '#A9C4A1') + P('M280 48H326V332H270Q290 180 280 48Z', '#A9C4A1') + L('M72 62Q78 190 68 320M312 62Q306 190 316 320') + R(46, 40, 290, 7, '#8A5A3B', 3)
      + pot(138, 306, 30, 22) + plantLeaves(138, 286, .9)
      + R(430, 92, 120, 92, '#C49A5E', 3) + R(440, 102, 100, 72, '#F5EBD6') + P('M440 174L478 132 500 154 518 138 540 174Z', '#9DBF9A') + C(522, 118, 7, '#F2C46D')
      + R(572, 110, 70, 88, '#8A5A3B', 3) + R(580, 118, 54, 72, '#F6DED4') + L('M607 182V152') + E(607, 146, 10, 13, '#E8907A') + E(598, 168, 7, 4, '#86B184')
      + E(372, 366, 18, 5, '#6B4A33') + R(370, 212, 4, 154, '#6B4A33') + P('M344 216H400L388 166H356Z', '#F6E3B4')
      + E(560, 432, 226, 42, '#BBD3EA') + `<ellipse cx="560" cy="432" rx="190" ry="30" fill="none" class="ln" stroke-dasharray="7 9"/>`
      + R(410, 228, 300, 84, '#7FAE8C', 24) + R(396, 286, 328, 62, '#6E9F7C', 16) + R(388, 262, 44, 88, '#76A684', 18) + R(690, 262, 44, 88, '#76A684', 18)
      + R(414, 346, 8, 16, '#6B4A33', 2) + R(700, 346, 8, 16, '#6B4A33', 2) + L('M560 292V344')
      + R(468, 382, 176, 12, '#A8754C', 4) + R(482, 394, 7, 34, '#8A5A3B') + R(624, 394, 7, 34, '#8A5A3B')
      + R(488, 370, 42, 12, '#E8907A', 2) + R(492, 360, 36, 10, '#6F9FD8', 2)
      + pot(757, 372, 46, 48, '#D9C7A7') + plantLeaves(757, 326, 1.5, ['#5F9468', '#6E9F6E', '#4F8460']) + plantLeaves(748, 330, 1.1, ['#86B184', '#5F9468', '#6E9F6E']);
    let top = '';
    if (d) {
      b += G('rotate(-18 346 452)', R(310, 428, 72, 52, '#E8A18C', 14)) + R(612, 250, 66, 50, '#F4E7CF', 14)
        + R(200, 420, 86, 60, '#D9B07A', 3) + P('M200 420l14-14h86l-14 14Z', '#E5C38F') + L('M214 446h52')
        + R(556, 364, 16, 18, '#FFFFFF', 3) + R(596, 366, 14, 16, '#DCEBF7', 3)
        + C(150, 452, 9, '#F4EFE4') + C(172, 464, 6, '#F4EFE4') + C(430, 474, 8, '#F4EFE4') + P('M640 456q10-8 22-2l6 14q-12 6-24 0Z', '#6F9FD8')
        + G('rotate(12 120 470)', R(90, 462, 60, 6, '#E8907A', 2));
      top = `<g filter="url(#kw-wob)">` + `<rect x="92" y="72" width="196" height="226" fill="#8C7B5E" opacity=".28"/>`
        + smear('M118 108l34-20M136 132l40-24M240 240l34-18', .2)
        + stain(520, 440, 44, 11) + stain(650, 420, 26, 8, .2) + stain(300, 410, 20, 6, .18) + stain(566, 383, 10, 3, .4)
        + specks(11, 90, 0, 360, 800, 140) + specks(12, 40, 380, 230, 360, 120, '#7A6A55', 1.6)
        + cobweb(800, 0, 1.1) + `</g><rect width="800" height="500" fill="#8C7350" opacity=".12"/>` + dirtyFX(61, [250, 410]);
      b += G('rotate(-9 505 138)', R(430, 92, 120, 92, '#C49A5E', 3) + R(440, 102, 100, 72, '#E9E0CC')) + R(258, 440, 64, 40, '#E8C9A0', 3) + P('M262 444l26 10 30-8', 'none') + C(296, 458, 9, '#E3A062') + C(276, 462, 4, '#C0392B')
        + G('rotate(24 700 470)', P('M690 456h16v18q0 8 10 8v8h-20q-6 0-6-8Z', '#9DBF9A')) + P('M588 340l20 26h-14Z', '#F4F1EA') + E(612, 372, 26, 6, '#8C6A44');
    } else {
      top = cleanFX(92, 72, 196, 226);
      b += R(446, 246, 70, 54, '#E8A18C', 14) + R(606, 248, 70, 52, '#F4E7CF', 14) + L('M470 262q10 8 22 0')
        + P('M560 382c-6-10-6-22 0-30h14c6 8 6 20 0 30Z', '#DCEBF7') + L('M566 352c-4-14-12-22-20-26M568 352c0-16 2-26 8-34M570 352c6-12 14-18 22-20')
        + C(546, 326, 7, '#E8907A') + C(576, 316, 7, '#F2C46D') + C(592, 332, 6, '#E8907A')
        + E(402, 438, 34, 15, '#E3A062') + C(372, 431, 12, '#E3A062') + P('M364 424l1-12 8 7Z', '#E3A062') + P('M376 421l5-10 4 12Z', '#E3A062')
        + L('M434 446q18 2 10-16M392 426q4 8 0 18M406 424q4 8 0 20M367 432q3 2 6 0');
      top += shine(112, 92, 50, 6) + shine(150, 150, 40, 4) + shine(214, 200, 34, 4)
        + sparkle(160, 120, 1.1) + sparkle(250, 250, .8) + sparkle(520, 300, .8, '#FBF6EC') + sparkle(700, 420, .9) + sparkle(470, 450, .7) + sparkle(610, 120, .6);
    }
    return svg(800, 500, paint(bg, b, top));
  };

  SC.kitchen = d => {
    const bg = R(0, 0, 800, 372, '#EEF3EA') + R(0, 176, 800, 78, 'url(#kw-tile)') + R(0, 372, 800, 128, 'url(#kw-check)');
    let b = R(40, 40, 296, 118, '#9DBF9A', 4) + L('M139 40V158M238 40V158') + C(126, 140, 3, '#C9A35C') + C(152, 140, 3, '#C9A35C') + C(225, 140, 3, '#C9A35C') + C(251, 140, 3, '#C9A35C')
      + R(474, 40, 286, 118, '#9DBF9A', 4) + L('M569 40V158M664 40V158') + C(556, 140, 3, '#C9A35C') + C(582, 140, 3, '#C9A35C') + C(651, 140, 3, '#C9A35C') + C(677, 140, 3, '#C9A35C')
      + R(350, 46, 110, 112, '#F7F1E4', 3) + R(360, 56, 90, 92, '#CFE3F2') + P('M360 128Q392 104 420 116T450 110V148H360Z', '#A9CBA1') + R(402, 56, 6, 92, '#F7F1E4') + R(360, 98, 90, 5, '#F7F1E4')
      + P('M344 40H466V58Q452 70 438 58Q424 70 410 58Q396 70 382 58Q368 70 354 58Q348 64 344 58Z', '#E8A18C')
      + L('M58 184H320M96 184V196M150 184V194M206 184V198') + C(96, 214, 17, '#C77A55') + C(96, 214, 10, '#B8683F') + C(150, 212, 15, '#C77A55') + C(150, 212, 9, '#B8683F') + R(196, 198, 20, 34, '#C9A35C', 8)
      + R(24, 252, 752, 14, '#C49066', 3)
      + R(36, 266, 364, 100, '#9DBF9A', 3) + L('M157 266V366M278 266V366') + R(90, 290, 14, 4, '#C9A35C', 2) + R(210, 290, 14, 4, '#C9A35C', 2) + R(330, 290, 14, 4, '#C9A35C', 2)
      + R(410, 266, 140, 100, '#3E4C57', 4) + R(426, 300, 108, 52, '#22303A', 6) + R(432, 290, 96, 4, '#C9CED3', 2) + C(436, 278, 4, '#C9A35C') + C(456, 278, 4, '#C9A35C') + C(504, 278, 4, '#C9A35C') + C(524, 278, 4, '#C9A35C')
      + R(560, 266, 204, 100, '#9DBF9A', 3) + L('M662 266V366') + R(640, 290, 14, 4, '#C9A35C', 2) + R(674, 290, 14, 4, '#C9A35C', 2)
      + E(452, 250, 22, 4, '#2B343B') + E(510, 250, 22, 4, '#2B343B') + R(486, 218, 48, 32, '#6F9FD8', 5) + E(510, 218, 26, 5, '#8DB4E4') + C(510, 211, 4, '#3E4C57')
      + R(200, 246, 104, 8, '#D8DEE2', 3) + R(259, 222, 6, 24, '#C9CED3', 2) + L('M262 222V212Q262 206 270 206H286')
      + R(600, 192, 62, 60, '#D9B07A', 12) + C(631, 204, 4, '#FBF6EC')
      + pot(354, 252, 26, 18) + plantLeaves(354, 236, .7)
      + E(706, 404, 34, 9, '#B98458') + L('M684 410L676 470M728 410L736 470M706 412V474M682 446H730');
    let top = '';
    if (d) {
      b += E(110, 246, 34, 7, '#FFFFFF') + E(110, 240, 30, 6, '#F4F1EA') + E(112, 234, 28, 6, '#FFFFFF') + R(150, 222, 18, 24, '#DCEBF7', 3)
        + P('M748 372c-16 0-22-30-6-48 12-12 32-8 36 8 4 20-12 40-30 40Z', '#4A4F55') + L('M756 330l-4-10M762 328l6-10')
        + G('rotate(-30 660 452)', R(640, 446, 40, 10, '#F2D06B', 5));
      top = `<g filter="url(#kw-wob)">` + specks(21, 70, 20, 180, 760, 70, '#8A5A2B', 2.6)
        + `<rect x="426" y="300" width="108" height="52" rx="6" fill="#7A5230" opacity=".5"/>` + smear('M440 320q20-10 40 4t40-2', .45)
        + `<path d="M492 248q2 12-2 18M520 248q-2 10 2 16" stroke="#3B2A1E" stroke-width="5" opacity=".5" fill="none"/>`
        + stain(110, 250, 30, 4, .3) + stain(300, 430, 42, 10) + stain(560, 470, 30, 8) + stain(160, 480, 26, 7) + stain(470, 410, 18, 5, .2)
        + stain(130, 320, 8, 5, .2, '#555') + stain(250, 332, 7, 5, .2, '#555') + stain(610, 318, 8, 6, .2, '#555')
        + specks(22, 80, 0, 380, 800, 120, '#6E5A44', 2) + cobweb(0, 0, 1, true) + `</g><rect width="800" height="500" fill="#8C7350" opacity=".12"/>` + dirtyFX(62, [740, 330]);
      b += P('M560 372c-10-40 0-64 30-70 26 4 36 30 26 70Z', '#3E4A45') + P('M576 304q14-10 26 0l-6 8h-14Z', '#3E4A45') + C(574, 384, 7, '#C9A35C') + R(600, 380, 22, 8, '#E8907A', 2)
        + P('M430 250q10-14 22-4 10 10 0 16Z', '#B5583F') + E(300, 372, 30, 5, '#B5583F');
    } else {
      top = cleanFX(360, 56, 90, 92);
      b += P('M78 240h64q-4 14-32 14t-32-14Z', '#DCEBF7') + C(96, 234, 8, '#F2D06B') + C(112, 230, 9, '#E8907A') + C(126, 235, 8, '#9DC07A')
        + R(470, 292, 24, 42, '#E8A18C', 2) + L('M470 302h24M470 324h24');
      top += shine(436, 306, 30, 5) + shine(470, 312, 24, 4) + shine(60, 60, 50, 5) + shine(500, 60, 50, 5)
        + sparkle(130, 100, .9) + sparkle(560, 110, .8) + sparkle(300, 300, .8) + sparkle(640, 320, .7) + sparkle(250, 420, .9) + sparkle(600, 440, .8) + sparkle(420, 200, .6);
    }
    return svg(800, 500, paint(bg, b, top));
  };

  SC.bath = d => {
    const bg = R(0, 0, 800, 180, '#F3F6F4') + R(0, 180, 800, 192, 'url(#kw-tile)') + R(0, 372, 800, 128, 'url(#kw-check2)') + R(0, 176, 800, 6, '#E4ECEE');
    let b = R(70, 40, 112, 96, '#F7F1E4', 3) + R(80, 50, 92, 76, '#DCEBF5') + R(123, 50, 6, 76, '#F7F1E4') + soft(C(150, 72, 10, '#F8DC8C'))
      + P('M52 252H392Q394 330 330 350H112Q50 330 52 252Z', '#FFFFFF') + R(40, 244, 364, 14, '#F4F1EA', 7)
      + P('M104 348l-10 20h18l6-16Z', '#C9A35C') + P('M338 348l10 20h-18l-6-16Z', '#C9A35C')
      + P('M372 244V214Q372 204 382 204H394V212H384V244Z', '#C9A35C')
      + R(430, 168, 76, 5, '#C9A35C', 2)
      + E(600, 132, 60, 74, '#C9A35C') + E(600, 132, 50, 64, '#DCEBF5')
      + P('M534 232H666Q662 272 600 276Q538 272 534 232Z', '#FFFFFF') + P('M584 274H616L622 366H578Z', '#FFFFFF') + P('M596 232V214H612V220H602V232Z', '#C9A35C')
      + R(642, 212, 14, 20, '#6F9FD8', 3) + L('M646 212l-3-14M652 212l3-12')
      + R(690, 178, 96, 7, '#B98458', 2) + pot(717, 178, 26, 20) + plantLeaves(717, 160, .7) + R(742, 152, 14, 26, '#F2C46D', 4) + R(762, 160, 12, 18, '#9DBF9A', 3)
      + P('M700 372l-8-66h76l-8 66Z', '#D9B07A') + L('M698 322h70M700 340h66M702 356h62')
      + R(150, 388, 190, 42, '#A8C9A0', 12) + L('M162 396h166M162 422h166');
    let top = '';
    if (d) {
      b += P('M420 404c20-14 60-10 74 4s-6 30-34 30-56-14-40-34Z', '#E8A18C') + L('M440 412q20 6 40 0')
        + G('rotate(80 742 370)', R(730, 356, 14, 26, '#F2C46D', 4)) + C(222, 452, 7, '#F4F1EA');
      top = `<g filter="url(#kw-wob)">` + `<path d="M66 276Q220 290 384 276" stroke="#8A6A44" stroke-width="6" opacity=".45" fill="none"/>`
        + specks(31, 60, 560, 80, 80, 110, '#8C8C8C', 3) + C(586, 120, 4, '#FFFFFF') + C(612, 150, 3, '#FFFFFF') + C(598, 100, 3, '#FFFFFF')
        + specks(32, 70, 10, 330, 200, 40, '#3E5A3A', 1.8) + specks(33, 40, 690, 190, 100, 40, '#3E5A3A', 1.6)
        + C(378, 224, 6, '#E9EEF0') + C(386, 236, 5, '#E9EEF0') + C(598, 226, 5, '#E9EEF0')
        + stain(520, 440, 60, 14, .28, '#7FA3B8') + stain(260, 470, 30, 8, .25, '#7FA3B8') + stain(600, 300, 24, 10, .2)
        + specks(34, 60, 0, 380, 800, 120, '#6E5A44', 1.8) + cobweb(800, 0, 1) + `</g><rect width="800" height="500" fill="#8C7350" opacity=".12"/>` + dirtyFX(63, [460, 400]);
      b += G('rotate(14 470 250)', R(442, 172, 52, 84, '#C99A86', 3)) + R(620, 380, 50, 16, '#9DBF9A', 4) + P('M630 380q6-10 14 0', '#fff') + E(250, 350, 40, 6, '#8FA88A');
    } else {
      top = cleanFX(80, 50, 92, 76);
      b += R(442, 172, 52, 84, '#E8A18C', 3) + L('M442 236H494M442 244H494')
        + C(120, 246, 14, '#FFFFFF') + C(146, 238, 18, '#FFFFFF') + C(180, 244, 13, '#FFFFFF') + C(230, 240, 16, '#FFFFFF') + C(262, 246, 12, '#FFFFFF') + C(300, 240, 15, '#FFFFFF')
        + E(330, 236, 12, 9, '#F2D06B') + C(338, 224, 6, '#F2D06B') + P('M343 224l6 2-6 2Z', '#E8907A')
        + R(80, 228, 14, 18, '#FBF6EC', 2) + P('M87 228q-4-8 0-14 4 6 0 14Z', '#F2C46D')
        + R(704, 290, 56, 10, '#DCEBF7', 3) + R(708, 282, 48, 10, '#E8A18C', 3);
      top += shine(570, 90, 40, 6) + shine(600, 120, 30, 4) + shine(110, 60, 30, 4)
        + sparkle(220, 300, .9) + sparkle(600, 300, .7) + sparkle(470, 120, .7) + sparkle(380, 420, .8) + sparkle(130, 410, .7, '#FBF6EC') + sparkle(660, 400, .6);
    }
    return svg(800, 500, paint(bg, b, top));
  };

  SC.reno = d => {
    const bg = R(0, 0, 800, 372, d ? '#E9E3D6' : '#F4F0E8') + R(0, 372, 800, 128, 'url(#kw-plank)') + R(0, 362, 800, 12, '#FBF8F2');
    let b = R(100, 56, 250, 270, '#FFFFFF', 4) + R(114, 70, 222, 242, '#CFE3F2')
      + P('M114 230Q170 190 230 210T336 196V312H114Z', '#B7D1AE')
      + R(130, 236, 34, 40, '#F3D3B5') + P('M126 238l21-18 21 18Z', '#B5583F') + R(176, 226, 30, 50, '#E9C9A0') + P('M172 228l19-16 19 16Z', '#9C4A35')
      + R(222, 240, 40, 36, '#F1E2C6') + P('M218 242l24-18 24 18Z', '#B5583F') + R(282, 214, 16, 62, '#EFE7D6') + P('M278 216l12-28 12 28Z', '#8A7F73')
      + R(114, 276, 222, 36, '#9CC29A') + R(222, 70, 8, 242, '#FFFFFF') + R(114, 186, 222, 8, '#FFFFFF') + R(90, 322, 270, 12, '#F6F2EA', 3)
      + R(150, 334, 150, 30, '#FFFFFF', 4) + L('M166 336v26M182 336v26M198 336v26M214 336v26M230 336v26M246 336v26M262 336v26M278 336v26')
      + R(632, 96, 120, 276, '#FFFFFF', 2) + R(646, 112, 92, 110, '#F6F2EA', 2) + R(646, 236, 92, 120, '#F6F2EA', 2) + C(742, 236, 5, '#C9A35C');
    let top = '';
    if (d) {
      b += L('M470 0V92') + C(470, 102, 10, '#FBF1C9') + L('M560 0q-8 40 8 60t-4 34M574 0q6 30-4 52')
        + R(30, 300, 100, 72, '#C9A06A', 2) + R(46, 250, 80, 52, '#D4AE78', 2) + L('M30 318h100M80 300v18') + R(82, 250, 8, 52, '#E8D9A8')
        + P('M428 372l40-222h8l-36 222Z', '#C9A06A') + P('M524 372l-40-222h-8l36 222Z', '#C9A06A') + R(448, 320, 60, 6, '#B88A5E') + R(456, 270, 44, 6, '#B88A5E') + R(462, 220, 32, 6, '#B88A5E')
        + P('M540 372l-6-44h56l-6 44Z', '#FFFFFF') + E(562, 328, 28, 6, '#6F9FD8') + P('M536 332q3 12 1 22 5-4 5-22Z', '#6F9FD8') + L('M534 330q28-36 56 0')
        + P('M596 372l10-16h70l10 16Z', '#B0B6BC') + R(604, 328, 60, 16, '#6F9FD8', 8) + L('M664 336h14v20');
      top = `<g filter="url(#kw-wob)"><path d="M124 80L326 302M326 80L124 302" stroke="#E8D9A8" stroke-width="12" opacity=".95"/>`
        + `<path d="M150 374H520L600 500H80Z" fill="#DDE6EC" opacity=".55"/><path d="M190 400q60 20 120 0t140 10M160 450q90 18 180-4t170 10" stroke="#B9C6CE" stroke-width="2" fill="none"/>`
        + `<path d="M500 120q40-30 80 0t20 60-60 30-50-20Z" fill="#B9B2A6" opacity=".45"/><path d="M400 80q2 20-2 30M406 80q4 26 0 40" stroke="#6F9FD8" stroke-width="4" opacity=".6" fill="none"/>`
        + [[200, 460, -20], [240, 440, -16], [282, 466, -24], [330, 446, -18], [372, 474, -22]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="6" transform="rotate(${r} ${x} ${y})" fill="#8C8279" opacity=".35"/>`).join('')
        + specks(41, 120, 0, 360, 800, 140, '#FFFFFF', 3.2) + specks(42, 60, 0, 0, 800, 360, '#A89E90', 1.6) + specks(43, 50, 0, 380, 800, 120, '#6E5A44', 2)
        + `</g><rect width="800" height="500" fill="#FFFFFF" opacity=".16"/><rect width="800" height="500" fill="#8C7350" opacity=".08"/>` + `<rect width="800" height="500" fill="url(#kw-vig)" opacity=".7"/>` + motes(64, 60, 20, 20, 760, 460, '#F4F1EA', 'ba-mote');
      b += [[160, 470], [210, 446], [262, 474], [316, 448], [368, 476]].map(([x, y], i) => G(`rotate(${i % 2 ? 8 : -8} ${x} ${y})`, E(x, y, 9, 15, '#8C8279') + E(x, y - 22, 7, 8, '#8C8279'))).join('');
    } else {
      top = cleanFX(114, 70, 222, 242);
      b += L('M470 0V70') + P('M436 112H504L492 70H448Z', '#F2C46D')
        + R(420, 130, 92, 70, '#C49A5E', 3) + R(428, 138, 76, 54, '#F5EBD6') + P('M428 192L456 160 474 176 488 164 504 192Z', '#9DBF9A')
        + E(470, 440, 200, 34, '#DCEBD9') + `<ellipse cx="470" cy="440" rx="166" ry="24" fill="none" class="ln" stroke-dasharray="6 8"/>`
        + R(430, 240, 100, 60, '#E8A18C', 18) + R(420, 284, 120, 54, '#E1907A', 14) + R(412, 270, 26, 70, '#E8A18C', 12) + R(522, 270, 26, 70, '#E8A18C', 12)
        + R(428, 338, 6, 18, '#6B4A33') + R(526, 338, 6, 18, '#6B4A33') + R(452, 256, 50, 34, '#F4E7CF', 10)
        + pot(590, 372, 42, 40, '#D9C7A7') + plantLeaves(590, 334, 1.4, ['#5F9468', '#6E9F6E', '#4F8460']);
      top += shine(120, 90, 46, 6) + shine(240, 120, 40, 5)
        + `<path d="M260 420l40-10M330 470l60-14M560 470l50-12" stroke="#fff" stroke-opacity=".8" stroke-width="4" stroke-linecap="round"/>`
        + sparkle(300, 400, 1) + sparkle(620, 430, .8) + sparkle(700, 200, .7) + sparkle(400, 60, .6) + sparkle(160, 450, .8) + sparkle(560, 240, .6);
    }
    return svg(800, 500, paint(bg, b, top));
  };

  SC.windows = d => {
    const bg = R(0, 0, 800, 500, '#F1E7D6') + R(0, 430, 800, 70, 'url(#kw-plank)');
    let b = P('M96 20H170Q160 200 184 420H96Z', '#DCEBF5') + P('M630 20H704V420H616Q640 200 630 20Z', '#DCEBF5') + L('M118 34q10 180 30 370M682 34q-10 180-30 370')
      + R(150, 36, 500, 348, '#FFFFFF', 4) + R(164, 50, 472, 320, '#C4DFF3')
      + soft(C(560, 100, 22, '#FBE3A0') + E(262, 100, 50, 15, '#FFFFFF') + E(292, 90, 34, 17, '#FFFFFF') + E(470, 130, 40, 12, '#FFFFFF'))
      + P('M164 250Q260 170 360 210T560 180T636 196V370H164Z', '#A9CBA1')
      + R(214, 238, 40, 44, '#F3D3B5') + P('M210 240l24-18 24 18Z', '#B5583F') + R(220, 256, 28, 9, '#8A5A3B')
      + R(262, 226, 46, 56, '#E9C9A0') + P('M258 228l27-20 27 20Z', '#9C4A35') + R(270, 244, 30, 9, '#8A5A3B')
      + R(316, 240, 38, 42, '#F6E7CF') + P('M312 242l23-16 23 16Z', '#B5583F')
      + R(420, 196, 22, 60, '#EFE7D6') + P('M414 198l17-34 17 34Z', '#7F7A72')
      + R(470, 228, 44, 54, '#DCC7E0') + P('M466 230l26-18 26 18Z', '#9C4A35') + R(476, 246, 32, 9, '#8A5A3B')
      + R(522, 236, 40, 46, '#F3D3B5') + P('M518 238l24-18 24 18Z', '#B5583F')
      + P('M164 300Q300 270 420 290T636 284V370H164Z', '#86B184') + R(198, 300, 4, 20, '#7A5A3E') + C(200, 298, 16, '#6E9F6E') + R(598, 296, 4, 22, '#7A5A3E') + C(600, 292, 18, '#5F9468')
      + R(394, 50, 12, 320, '#FFFFFF') + R(164, 204, 472, 10, '#FFFFFF') + R(410, 220, 6, 24, '#C9A35C', 3)
      + R(86, 14, 628, 7, '#8A5A3B', 3) + R(128, 384, 544, 18, '#F7F1E4', 3)
      + pot(214, 384, 40, 30) + plantLeaves(214, 356, 1) + C(200, 322, 7, '#E8907A') + C(222, 316, 7, '#E8907A') + C(212, 330, 6, '#F08E82')
      + pot(600, 384, 36, 26, '#9DBF9A') + E(600, 352, 20, 10, '#86B184') + E(600, 346, 12, 8, '#6E9F6E');
    let top = '';
    if (d) {
      b += P('M640 396q10-10 22-4-6 10-22 4Z', '#C9874E') + P('M300 396q8-12 20-6-6 10-20 6Z', '#B8783E') + P('M500 398q10-8 18-2-6 8-18 2Z', '#C9874E');
      top = `<g filter="url(#kw-wob)"><rect x="164" y="50" width="230" height="154" fill="#8C7B5E" opacity=".36"/><rect x="406" y="50" width="230" height="154" fill="#8C7B5E" opacity=".3"/><rect x="164" y="214" width="230" height="156" fill="#8C7B5E" opacity=".32"/><rect x="406" y="214" width="230" height="156" fill="#8C7B5E" opacity=".38"/>`
        + smear('M200 110l50-34M226 140l56-38M450 300l60-40M478 330l50-34M214 300l44-30', .22)
        + specks(51, 90, 164, 50, 472, 320, '#5E5244', 2.4) + specks(52, 50, 130, 384, 540, 18, '#6E5A44', 1.8)
        + cobweb(164, 50, .9, true) + cobweb(636, 50, .6) + `</g>` + `<rect width="800" height="500" fill="url(#kw-vig)" opacity=".8"/>` + fly(300, 150, 0) + fly(520, 260, 1.1)
        + [[230, 130], [560, 120], [330, 300], [500, 330]].map(([x, y]) => `<g opacity=".35" fill="none" stroke="#6E5A44" stroke-width="1.6"><ellipse cx="${x}" cy="${y}" rx="9" ry="12"/><ellipse cx="${x}" cy="${y}" rx="5" ry="7"/></g>`).join('');
    } else {
      top = cleanFX(164, 50, 472, 320, 430).replace('class="ba-beam"', 'class="ba-beam" opacity=".55"');
      b += R(470, 374, 70, 10, '#3E4C57', 3) + R(500, 340, 8, 34, '#6F9FD8', 3) + spray(560, 384, .8);
      top += shine(190, 70, 70, 7) + shine(240, 90, 50, 4) + shine(430, 70, 70, 7) + shine(470, 100, 44, 4) + shine(190, 240, 60, 6) + shine(440, 250, 60, 6)
        + sparkle(360, 90, 1) + sparkle(600, 160, .8) + sparkle(250, 330, .8) + sparkle(560, 320, .9) + sparkle(400, 400, .6, '#FBF6EC');
    }
    return svg(800, 500, paint(bg, b, top));
  };

  /* ---------- "room by room" explorer (600x400). Hotspots in app.js point at:
     kitchen hood / oven door / cabinet fronts · bath tiles / shower glass + taps / toilet
     living skirting / switch + door / under the sofa · windows glass / frame track / sill */
  const glass = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#C4DFF3" fill-opacity=".45"/>`;
  const EX = {};
  EX.kitchen = () => svg(600, 400, paint(R(0, 0, 600, 400, '#EEF3EA') + R(0, 140, 600, 90, 'url(#kw-tile)') + R(0, 330, 600, 70, 'url(#kw-check)'),
    R(30, 40, 170, 100, '#9DBF9A', 4) + L('M115 40V140') + C(104, 124, 3, '#C9A35C') + C(126, 124, 3, '#C9A35C')
    + R(400, 40, 170, 100, '#9DBF9A', 4) + L('M485 40V140') + C(474, 124, 3, '#C9A35C') + C(496, 124, 3, '#C9A35C')
    + P('M252 26H348V86L392 130H208L252 86Z', '#E9E4DA') + R(212, 124, 176, 10, '#C9CED3', 3) + L('M232 129h136', 'thin')
    + R(16, 228, 568, 14, '#C49066', 3)
    + R(26, 242, 176, 88, '#9DBF9A', 3) + L('M114 242V330') + R(92, 262, 14, 4, '#C9A35C', 2) + R(122, 262, 14, 4, '#C9A35C', 2)
    + R(398, 242, 176, 88, '#9DBF9A', 3) + L('M486 242V330') + R(464, 262, 14, 4, '#C9A35C', 2) + R(494, 262, 14, 4, '#C9A35C', 2)
    + R(212, 242, 176, 88, '#3E4C57', 4) + R(230, 272, 140, 48, '#22303A', 6) + R(236, 258, 128, 5, '#C9CED3', 2)
    + E(262, 226, 24, 4, '#2B343B') + E(338, 226, 24, 4, '#2B343B') + R(318, 194, 44, 30, '#6F9FD8', 5) + E(340, 194, 24, 5, '#8DB4E4') + C(340, 188, 3, '#3E4C57')
    + pot(66, 228, 26, 18) + plantLeaves(66, 212, .7)
    + P('M450 216h64q-4 12-32 12t-32-12Z', '#DCEBF7') + C(466, 210, 8, '#F2D06B') + C(482, 206, 9, '#E8907A') + C(497, 211, 8, '#9DC07A'),
    shine(60, 60, 40, 5) + shine(430, 60, 40, 5) + shine(240, 280, 28, 4) + sparkle(300, 160, .7) + sparkle(540, 300, .7) + sparkle(160, 370, .7)), { cls: 'room' });
  EX.bath = () => svg(600, 400, paint(R(0, 0, 600, 330, 'url(#kw-tile)') + R(0, 330, 600, 70, 'url(#kw-check2)'),
    E(66, 96, 40, 50, '#C9A35C') + E(66, 96, 32, 42, '#DCEBF5') + P('M16 190H116Q112 220 66 224Q20 220 16 190Z', '#FFFFFF') + P('M54 222H78L84 330H48Z', '#FFFFFF') + P('M60 190V172H74V178H66V190Z', '#C9A35C')
    + R(206, 150, 100, 6, '#B98458', 2) + R(216, 126, 14, 24, '#9DBF9A', 4) + R(236, 132, 12, 18, '#F2C46D', 3) + pot(276, 150, 22, 16) + plantLeaves(276, 136, .55)
    + R(222, 194, 60, 54, '#FFFFFF', 6) + C(252, 208, 5, '#C9CED3') + R(204, 244, 96, 10, '#F4F1EA', 5)
    + P('M206 254H298Q296 290 266 298L262 330H230L226 298Q208 290 206 254Z', '#FFFFFF')
    + R(318, 228, 18, 4, '#C9A35C', 2) + R(320, 232, 14, 22, '#FBF6EC', 3)
    + R(384, 316, 196, 14, '#FFFFFF', 3) + L('M520 40V70') + P('M504 70H536L530 82H510Z', '#C9A35C') + L('M470 156V140H520')
    + R(456, 156, 28, 14, '#C9A35C', 4) + C(470, 163, 4, '#E9E4DA') + R(540, 250, 22, 34, '#8FB2D6', 4)
    + glass(380, 36, 8, 280) + glass(388, 36, 192, 280) + `<path d="M380 36H580V316" fill="none" stroke="#9FB8C8" stroke-width="3"/>`
    + R(56, 348, 120, 14, '#A8C9A0', 6),
    shine(420, 60, 60, 6) + shine(470, 220, 50, 5) + shine(40, 70, 26, 4) + sparkle(250, 280, .7) + sparkle(150, 160, .7) + sparkle(520, 360, .7)), { cls: 'room' });
  EX.living = () => svg(600, 400, paint(R(0, 0, 600, 332, '#F3EADB') + R(0, 332, 600, 68, 'url(#kw-plank)') + R(0, 318, 600, 14, '#FBF6EC'),
    L('M0 318H600', 'thin')
    + R(230, 66, 140, 96, '#C49A5E', 3) + R(240, 76, 120, 76, '#F5EBD6') + P('M240 152L276 112 298 132 318 116 360 152Z', '#9DBF9A') + C(336, 96, 7, '#F2C46D')
    + R(470, 80, 96, 252, '#F7F1E4', 2) + R(480, 90, 76, 242, '#EDE3D0', 2) + R(492, 104, 52, 84, '#F4EBDD', 2) + R(492, 204, 52, 112, '#F4EBDD', 2) + C(548, 214, 4, '#C9A35C')
    + R(436, 182, 18, 26, '#FFFFFF', 3) + R(441, 188, 8, 12, '#E9E4DA', 1)
    + E(40, 346, 16, 4, '#6B4A33') + R(38, 182, 4, 164, '#6B4A33') + P('M16 186H64L54 142H26Z', '#F6E3B4')
    + E(300, 374, 220, 18, '#BBD3EA')
    + R(160, 308, 8, 38, '#6B4A33') + R(432, 308, 8, 38, '#6B4A33')
    + R(150, 200, 300, 70, '#7FAE8C', 22) + R(136, 252, 328, 58, '#6E9F7C', 14) + R(124, 234, 42, 80, '#76A684', 16) + R(434, 234, 42, 80, '#76A684', 16) + L('M300 260V306')
    + R(178, 214, 62, 46, '#E8A18C', 12) + R(360, 214, 62, 46, '#F4E7CF', 12),
    shine(250, 86, 26, 4) + sparkle(300, 330, .8) + sparkle(100, 340, .7) + sparkle(456, 160, .6) + sparkle(560, 360, .6)), { cls: 'room' });
  EX.windows = () => svg(600, 400, paint(R(0, 0, 600, 360, '#F1E7D6') + R(0, 360, 600, 40, 'url(#kw-plank)'),
    P('M70 24H124Q114 170 132 344H70Z', '#DCEBF5') + P('M476 24H530V344H468Q486 170 476 24Z', '#DCEBF5') + L('M88 36q8 150 22 300M512 36q-8 150-22 300') + R(60, 18, 480, 7, '#8A5A3B', 3)
    + R(110, 30, 380, 264, '#FFFFFF', 4) + R(126, 46, 170, 222, '#C4DFF3') + R(304, 46, 170, 222, '#C4DFF3')
    + soft(C(420, 96, 18, '#FBE3A0') + E(190, 96, 40, 12, '#FFFFFF') + E(214, 88, 26, 13, '#FFFFFF'))
    + P('M126 200Q200 160 296 186V268H126Z', '#A9CBA1') + P('M304 190Q390 150 474 176V268H304Z', '#A9CBA1') + P('M126 236Q220 214 296 228V268H126Z', '#86B184') + P('M304 232Q400 212 474 226V268H304Z', '#86B184')
    + R(296, 46, 8, 222, '#FFFFFF') + R(286, 140, 4, 22, '#C9A35C', 2)
    + R(110, 268, 380, 26, '#F7F1E4', 2) + L('M126 280H474', 'thin')
    + R(80, 296, 440, 30, '#F7F1E4', 3) + L('M86 310H514', 'thin')
    + pot(430, 298, 40, 30) + plantLeaves(430, 270, 1) + spray(200, 298, .6),
    shine(150, 70, 60, 7) + shine(186, 96, 40, 4) + shine(330, 70, 60, 7) + sparkle(260, 110, .9) + sparkle(420, 200, .7) + sparkle(330, 312, .7)), { cls: 'room' });

  /* ---------- service pictures (400x260) ---------- */
  const SV = {};
  const blob = f => soft(P('M60 214C14 170 30 70 118 50S300 18 352 80 384 214 300 236 104 252 60 214Z', f));
  SV.renovation = () => svg(400, 260, paint(R(0, 0, 400, 260, '#FBF6EC'), blob('#DCEBD9')
    + P('M60 236l38-176h8l-34 176Z', '#C9A06A') + P('M150 236l-34-176h-8l32 176Z', '#C9A06A') + R(80, 196, 58, 6, '#B88A5E') + R(88, 152, 42, 6, '#B88A5E') + R(96, 110, 28, 6, '#B88A5E')
    + P('M178 234l-6-52h64l-6 52Z', '#FFFFFF') + E(205, 182, 32, 7, '#6F9FD8') + P('M174 188q3 14 0 22 6-4 6-22Z', '#6F9FD8') + L('M174 184q31-42 62 0')
    + R(180, 236, 70, 16, '#F2C46D', 8) + L('M250 244h18v-18')
    + P('M300 70l8-4 52 128-8 4Z', '#B98458') + P('M334 196l30-14 24 40-46 18Z', '#E6C27A') + L('M346 212l10 22M358 206l12 24M370 200l12 22'),
    soft(E(292, 238, 30, 6, '#B9B2A6') + E(276, 232, 14, 5, '#C9C2B6')) + sparkle(260, 196, .8) + sparkle(300, 160, .6) + sparkle(244, 120, .5, '#F2C46D')));
  SV.apartment = () => svg(400, 260, paint(R(0, 0, 400, 260, '#FBF6EC'), blob('#DCEBF7')
    + R(40, 36, 110, 130, '#FFFFFF', 3) + R(50, 46, 90, 110, '#CFE3F2') + R(92, 46, 6, 110, '#FFFFFF') + R(50, 98, 90, 5, '#FFFFFF') + P('M50 140Q80 120 140 132V156H50Z', '#A9CBA1')
    + E(210, 240, 130, 14, '#E8C9B5')
    + R(160, 118, 130, 82, '#7FAE8C', 22) + R(150, 166, 150, 56, '#6E9F7C', 16) + R(142, 150, 30, 74, '#76A684', 14) + R(278, 150, 30, 74, '#76A684', 14)
    + R(160, 222, 6, 14, '#6B4A33') + R(284, 222, 6, 14, '#6B4A33') + R(190, 140, 60, 40, '#F4E7CF', 12)
    + E(334, 238, 16, 4, '#6B4A33') + R(332, 98, 4, 140, '#6B4A33') + P('M310 102H358L348 62H320Z', '#F6E3B4')
    + R(40, 200, 80, 8, '#A8754C', 3) + L('M50 208v30M110 208v30') + spray(62, 200, .7) + P('M90 200q6-14 22-10l2 10Z', '#F2C46D')
    + pot(376, 238, 30, 24) + plantLeaves(376, 216, .9),
    sparkle(200, 100, .7) + sparkle(90, 70, .6) + sparkle(330, 160, .5, '#F2C46D')));
  SV.event = () => {
    let flags = '';
    for (let i = 1; i < 9; i++) { const tt = i / 9, x = 20 + 360 * tt, y = 40 + 2 * tt * (1 - tt) * 50; flags += P(`M${(x - 11).toFixed(1)} ${(y - 1).toFixed(1)}h22l-11 22Z`, ['#E8907A', '#F2C46D', '#9DBF9A', '#6F9FD8'][i % 4]); }
    const conf = (() => { const r = rnd(77); let s = ''; for (let i = 0; i < 26; i++) s += `<rect x="${(30 + r() * 340).toFixed(0)}" y="${(80 + r() * 160).toFixed(0)}" width="6" height="3" rx="1" transform="rotate(${(r() * 180).toFixed(0)} ${(30 + r() * 340).toFixed(0)} ${(80 + r() * 160).toFixed(0)})" fill="${['#E8907A', '#F2C46D', '#6F9FD8', '#9DBF9A'][i % 4]}"/>`; return s; })();
    return svg(400, 260, paint(R(0, 0, 400, 260, '#FBF6EC'), blob('#F7E3DA')
      + L('M20 40Q200 90 380 40') + flags
      + L('M70 136q6 40-6 100M112 120q-4 50 4 116M92 160q4 30 0 76') + C(70, 112, 26, '#E8907A') + C(114, 98, 24, '#6F9FD8') + C(92, 142, 20, '#F2C46D')
      + P('M66 138l4 6 4-6Z', '#E8907A') + P('M110 122l4 6 4-6Z', '#6F9FD8')
      + R(180, 176, 140, 8, '#A8754C', 3) + L('M192 184v52M308 184v52')
      + P('M206 176l-4-32h18l-4 32Z', '#DCEBF7') + P('M240 176l-4-36h18l-4 36Z', '#DCEBF7') + E(282, 168, 20, 6, '#FFFFFF') + C(276, 160, 6, '#E8907A') + C(288, 160, 6, '#F2D06B')
      + P('M342 238c-14 0-20-30-4-44 12-10 30-6 34 8 4 18-12 36-30 36Z', '#4A4F55') + L('M350 196l-4-10M356 194l6-10'),
      conf + sparkle(160, 120, .6) + sparkle(330, 120, .7)));
  };
  SV.windows = () => svg(400, 260, paint(R(0, 0, 400, 260, '#FBF6EC'), blob('#DCEBF7')
    + R(90, 28, 220, 202, '#FFFFFF', 4) + R(102, 40, 94, 178, '#CFE3F2') + R(204, 40, 94, 178, '#CFE3F2')
    + P('M102 170Q140 140 196 156V218H102Z', '#A9CBA1') + P('M204 160Q250 136 298 150V218H204Z', '#A9CBA1') + R(78, 228, 244, 12, '#F7F1E4', 3)
    + R(218, 104, 72, 9, '#3E4C57', 3) + R(250, 112, 8, 44, '#6F9FD8', 3) + spray(326, 236, .9),
    `<g filter="url(#kw-wob)"><rect x="102" y="40" width="94" height="178" fill="#8C7B5E" opacity=".32"/>${specks(61, 30, 102, 40, 94, 178, '#5E5244', 2)}</g>`
    + shine(214, 52, 40, 6) + shine(240, 150, 40, 5) + sparkle(270, 70, .8) + sparkle(230, 190, .6) + sparkle(300, 30, .6, '#F2C46D')));
  SV.balcony = () => {
    let carve = '';
    for (let i = 0; i < 8; i++) carve += P(`M${42 + i * 44} 196q12 14 0 28q-12-14 0-28Z`, '#F1DCC4');
    return svg(400, 260, paint(R(0, 0, 400, 260, '#FBF6EC'), blob('#E5EED8')
      + R(30, 24, 340, 150, '#F1DCC4') + R(150, 44, 100, 130, '#FFFFFF') + R(160, 54, 80, 120, '#CFE3F2') + R(197, 54, 6, 120, '#FFFFFF')
      + P('M10 30H390L378 12H22Z', '#9C4A35') + R(20, 26, 10, 152, '#8A5A3B') + R(370, 26, 10, 152, '#8A5A3B')
      + R(14, 176, 372, 8, '#8A5A3B', 3) + R(20, 184, 360, 52, '#B98458') + carve + R(14, 234, 372, 8, '#8A5A3B', 3)
      + pot(80, 176, 30, 22) + plantLeaves(80, 156, .8) + C(70, 140, 5, '#E8907A') + C(88, 136, 5, '#E8907A')
      + pot(300, 176, 30, 22, '#9DBF9A') + E(300, 150, 16, 10, '#6E9F6E') + E(292, 160, 8, 16, '#86B184') + E(308, 162, 8, 18, '#86B184')
      + L('M30 40q14 40-2 80t6 60') + E(34, 60, 6, 4, '#6E9F6E') + E(26, 90, 6, 4, '#86B184') + E(34, 118, 6, 4, '#6E9F6E') + E(26, 146, 6, 4, '#86B184')
      + catSit(230, 176, .9, '#E3A062'),
      sparkle(120, 100, .7) + sparkle(270, 80, .6) + sparkle(350, 140, .5, '#F2C46D')));
  };
  SV.carpet = () => svg(400, 260, paint(R(0, 0, 400, 260, '#FBF6EC'), blob('#F3E6CF')
    + P('M40 206L290 206 336 244 86 244Z', '#E8907A') + P('M70 211L284 211 318 239 104 239Z', '#F2C46D') + P('M170 214l24 11-24 11-24-11Z', '#6F9FD8') + P('M234 214l20 11-20 11-20-11Z', '#9DBF9A')
    + L('M86 244l-6 8M110 244l-6 8M134 244l-6 8M158 244l-6 8M182 244l-6 8M206 244l-6 8M230 244l-6 8M254 244l-6 8M278 244l-6 8M302 244l-6 8')
    + R(30, 166, 140, 40, '#6F9FD8', 20) + E(170, 186, 12, 20, '#4F7FB8') + L('M170 180a5 5 0 1 1-1 0M58 174v24M96 174v24M134 174v24')
    + E(334, 188, 34, 22, '#9DBF9A') + C(318, 206, 7, '#3E4C57') + C(352, 206, 7, '#3E4C57') + C(306, 184, 5, '#3E4C57')
    + L('M302 182q-26-4-34-34') + P('M262 140l9 6-50 62-9-6Z', '#B9C3CB') + R(196, 204, 40, 9, '#3E4C57', 3),
    sparkle(160, 196, .8) + sparkle(250, 220, .6) + sparkle(110, 100, .6) + sparkle(370, 120, .5, '#F2C46D')));

  /* office: desk with a monitor, chair, city window, water cooler, plant */
  SV.commercial = () => svg(400, 260, paint(R(0, 0, 400, 260, '#FBF6EC'), blob('#DCEBF7')
    + R(30, 26, 150, 118, '#FFFFFF', 3) + R(40, 36, 130, 98, '#CFE3F2') + R(102, 36, 6, 98, '#FFFFFF')
    + R(52, 84, 22, 50, '#9FB6CC') + R(78, 66, 18, 68, '#8FA8C0') + R(114, 76, 24, 58, '#A9BFD3') + R(142, 92, 20, 42, '#93ABC3')
    + [0, 1, 2].map(i => R(56, 92 + i * 12, 4, 5, '#F6E3B4') + R(82, 76 + i * 14, 4, 5, '#F6E3B4') + R(120, 86 + i * 12, 4, 5, '#F6E3B4')).join('')
    + R(196, 150, 170, 10, '#B98458', 3) + R(206, 160, 8, 76, '#A8754C') + R(348, 160, 8, 76, '#A8754C') + R(300, 160, 50, 46, '#C99563', 2) + L('M300 182h50')
    + R(236, 88, 84, 54, '#3E4C57', 5) + R(242, 94, 72, 42, '#8DB4E4', 2) + P('M272 142h12l4 8h-20Z', '#3E4C57') + R(226, 144, 52, 6, '#DCE3EA', 2)
    + P('M248 104l14 10 10-6 16 14H248Z', '#BFE0C6') + R(330, 132, 12, 18, '#FFFFFF', 2) + R(334, 126, 4, 6, '#6B4A33')
    + R(136, 162, 60, 12, '#2F5D50', 6) + R(140, 120, 52, 46, '#3F7A66', 10) + R(162, 174, 8, 40, '#3E4C57') + P('M140 236l26-22 26 22', 'none') + L('M140 236l26-22 26 22')
    + R(28, 150, 40, 86, '#E9EEF2', 6) + R(32, 122, 32, 30, '#CFE3F2', 8) + R(40, 182, 16, 10, '#6F9FD8', 2)
    + pot(374, 238, 28, 24) + plantLeaves(374, 216, .9, ['#5F9468', '#6E9F6E', '#4F8460']),
    shine(250, 100, 26, 4) + shine(60, 50, 40, 5) + sparkle(300, 70, .8) + sparkle(110, 186, .6) + sparkle(380, 120, .55, '#F2C46D')));
  /* garden: striped freshly-mown lawn, a push mower, a picket fence, flowers */
  SV.lawn = () => {
    let stripes = '', fence = '', tufts = '';
    for (let i = 0; i < 9; i++) stripes += P(`M${-40 + i * 56} 260L${10 + i * 56} 150h28L${-12 + i * 56} 260Z`, i % 2 ? '#8DBE73' : '#A5CF86');
    for (let i = 0; i < 11; i++) fence += P(`M${18 + i * 36} 150V92l9-12 9 12V150Z`, '#FFFFFF');
    for (let i = 0; i < 7; i++) tufts += L(`M${300 + i * 12} 206l-3-12M${304 + i * 12} 206l2-14M${308 + i * 12} 206l4-10`, 'thin');
    return svg(400, 260, paint(R(0, 0, 400, 150, '#E3EEF6') + R(0, 150, 400, 110, '#A5CF86'),
      soft(E(330, 40, 36, 11, '#FFFFFF') + E(80, 30, 30, 9, '#FFFFFF')) + stripes
      + fence + R(10, 104, 390, 7, '#FFFFFF') + R(10, 132, 390, 7, '#FFFFFF')
      + E(46, 154, 40, 24, '#5C8A4F') + E(24, 160, 24, 18, '#6E9B5E') + C(36, 140, 5, '#E36A52') + C(56, 146, 5, '#F2C46D') + C(26, 152, 4, '#E8907A')
      + E(370, 156, 30, 20, '#5C8A4F') + C(360, 144, 5, '#F4F1EA') + C(378, 150, 4, '#E36A52')
      + P('M286 206h86q10 0 10 10v6h-104v-6q0-10 8-10Z', '#6E9F6E') + P('M290 196q30-14 74 0v10h-74Z', '#4F8460')
      + C(292, 226, 12, '#3E4C57') + C(292, 226, 5, '#B9C3CB') + C(366, 226, 12, '#3E4C57') + C(366, 226, 5, '#B9C3CB')
      + L('M298 198L254 150') + R(236, 140, 30, 9, '#3E4C57', 4) + L('M266 160l-14 6')
      + P('M212 236q10-8 22-2q-10 8-22 2Z', '#7FB06A') + P('M190 244q8-6 18-1q-8 7-18 1Z', '#8DBE73'),
      tufts + sparkle(150, 200, .8) + sparkle(250, 170, .6) + sparkle(110, 60, .55, '#F2C46D') + sparkle(330, 120, .5)));
  };

  /* ---------- steps (200x140) ---------- */
  const ST = {};
  const sblob = f => soft(P('M30 110C6 84 16 34 64 24S156 10 178 44 186 112 140 122 50 132 30 110Z', f));
  ST[1] = () => svg(200, 140, paint(R(0, 0, 200, 140, '#FBF6EC'), sblob('#DCEBD9')
    + R(70, 12, 62, 116, '#3E4C57', 10) + R(76, 22, 50, 94, '#FBF6EC', 4)
    + C(86, 40, 5, '#9DBF9A') + L('M96 40h22') + C(86, 60, 5, '#E8907A') + L('M96 60h18') + C(86, 80, 5, '#6F9FD8') + L('M96 80h22') + R(84, 96, 34, 12, '#197A55', 6)
    + L('M83 40l2 3 4-5', 'thin'), sparkle(150, 30, .6, '#F2C46D') + sparkle(48, 96, .5)), { par: 'xMidYMid meet' });
  ST[2] = () => svg(200, 140, paint(R(0, 0, 200, 140, '#FBF6EC'), sblob('#F7E3DA')
    + P('M40 36h84l42 34-42 34H40Z', '#F2C46D') + C(136, 70, 7, '#FBF6EC') + L('M143 70q20-6 30-26'), `<text x="66" y="84" font-size="38" font-family="Fraunces, 'Noto Serif Georgian', serif" fill="#3B3029">₾</text>` + sparkle(170, 110, .6)), { par: 'xMidYMid meet' });
  ST[3] = () => svg(200, 140, paint(R(0, 0, 200, 140, '#FBF6EC'), sblob('#DCEBF7')
    + R(48, 24, 104, 100, '#FFFFFF', 6) + R(48, 24, 104, 24, '#E8907A', 6) + R(68, 14, 7, 18, '#3E4C57', 3) + R(125, 14, 7, 18, '#3E4C57', 3)
    + [0, 1, 2, 3].map(r => [0, 1, 2, 3, 4].map(c => C(64 + c * 18, 62 + r * 16, 2.4, '#C9C2B6')).join('')).join('')
    + `<ellipse cx="118" cy="94" rx="11" ry="9" fill="none" class="ln"/>`, sparkle(160, 30, .6, '#F2C46D')), { par: 'xMidYMid meet' });
  ST[4] = () => svg(200, 140, paint(R(0, 0, 200, 140, '#FBF6EC'), sblob('#E5EED8')
    + P('M58 72l42-34 42 34v54H58Z', '#F6E7CF') + P('M48 74l52-44 52 44h-10l-42-34-42 34Z', '#B5583F') + R(90, 96, 20, 30, '#9DBF9A', 2) + R(68, 82, 14, 14, '#CFE3F2') + R(118, 82, 14, 14, '#CFE3F2')
    + R(124, 30, 10, 20, '#B5583F'), sparkle(150, 36, .9) + sparkle(40, 50, .6) + sparkle(168, 100, .6, '#F2C46D') + sparkle(100, 60, .5)), { par: 'xMidYMid meet' });

  /* ---------- feature still life (400x440) ---------- */
  const feat = () => svg(400, 440, paint(R(0, 0, 400, 300, '#F1E7D6') + R(0, 300, 400, 140, '#D9B48A') + R(0, 296, 400, 8, '#B07C4D'),
    R(40, 30, 170, 200, '#FFFFFF', 4) + R(52, 42, 146, 176, '#CFE3F2') + soft(C(160, 80, 16, '#F8DC8C')) + P('M52 170Q100 140 198 158V218H52Z', '#A9CBA1') + R(122, 42, 6, 176, '#FFFFFF') + R(52, 126, 146, 5, '#FFFFFF') + R(30, 228, 190, 10, '#F7F1E4', 3)
    + R(250, 60, 110, 6, '#B98458', 2) + pot(276, 60, 26, 20) + plantLeaves(276, 44, .7) + R(310, 34, 12, 26, '#E8907A', 3) + R(328, 40, 12, 20, '#6F9FD8', 3)
    + pot(48, 300, 44, 34) + plantLeaves(48, 266, 1.2, ['#5F9468', '#6E9F6E', '#4F8460'])
    + P('M104 290q98-150 196 0h-12q-86-130-172 0Z', '#B98458')
    + spray(120, 300, 1, '#9DBF9A') + R(172, 196, 9, 104, '#B98458', 4) + C(176.5, 196, 6, '#B98458')
    + R(196, 232, 26, 70, '#E8907A', 12) + L('M200 248h18') + R(226, 246, 26, 56, '#F2C46D', 12) + L('M230 262h18')
    + spray(262, 300, 1.1, '#8DB4E4')
    + P('M98 380l-12-96h232l-12 96Z', '#D9B07A') + L('M92 316h222M96 346h214M98 368h210M140 284v96M186 284v96M232 284v96M276 284v96')
    + P('M300 396h76l10 18h-76Z', '#DCEBF7') + L('M312 402h60'),
    `<path d="M52 42H198L330 300H100Z" fill="#FFF3C4" opacity=".22"/>` + sparkle(250, 140, .9) + sparkle(330, 240, .7) + sparkle(80, 380, .6, '#FBF6EC') + sparkle(170, 110, .6)));

  /* ---------- final: old Tbilisi house with a carved balcony (400x440) ---------- */
  const final = () => {
    let carve = '';
    for (let i = 0; i < 8; i++) carve += P(`M${52 + i * 42} 248q12 13 0 26q-12-13 0-26Z`, '#F1D9BE');
    return svg(400, 440, paint(R(0, 0, 400, 440, '#E3EEF6') + R(0, 418, 400, 22, '#D3A088'),
      soft(E(330, 50, 40, 12, '#FFFFFF') + E(70, 34, 34, 10, '#FFFFFF'))
      + R(40, 96, 320, 324, '#F1D9BE') + P('M24 100H376L352 62H48Z', '#9C4A35') + R(300, 38, 26, 40, '#B5644A')
      + R(70, 128, 60, 98, '#CFE3F2') + R(97, 128, 6, 98, '#F1D9BE') + R(270, 128, 60, 98, '#CFE3F2') + R(297, 128, 6, 98, '#F1D9BE') + R(170, 128, 60, 98, '#8A5A3B') + L('M200 128v98')
      + R(30, 112, 8, 132, '#8A5A3B') + R(196, 112, 8, 132, '#8A5A3B') + R(362, 112, 8, 132, '#8A5A3B') + R(24, 106, 352, 8, '#8A5A3B', 2)
      + R(24, 234, 352, 10, '#8A5A3B', 2) + R(30, 244, 340, 34, '#B98458') + carve + R(24, 276, 352, 8, '#8A5A3B', 2)
      + P('M70 410V334a30 30 0 0 1 60 0V410Z', '#CFE3F2') + L('M100 304v106M70 360h60') + P('M170 420V330a30 30 0 0 1 60 0V420Z', '#6E9F7C') + C(216, 380, 4, '#C9A35C')
      + P('M270 410V334a30 30 0 0 1 60 0V410Z', '#CFE3F2') + L('M300 304v106M270 360h60')
      + pot(90, 234, 26, 18) + C(84, 206, 6, '#E8907A') + C(96, 202, 6, '#E8907A') + plantLeaves(90, 216, .6)
      + pot(320, 234, 26, 18, '#9DBF9A') + plantLeaves(320, 216, .6) + catSit(250, 234, .8, '#E3A062')
      + L('M38 420q-16-60 4-120t-2-120') + E(42, 380, 7, 4, '#6E9F6E') + E(32, 340, 7, 4, '#86B184') + E(44, 300, 7, 4, '#6E9F6E') + E(34, 260, 7, 4, '#86B184') + E(40, 220, 7, 4, '#6E9F6E')
      + L('M140 52q6-5 12 0q6-5 12 0M176 40q5-4 10 0q5-4 10 0'),
      sparkle(160, 170, .9) + sparkle(310, 170, .7) + sparkle(120, 380, .7) + sparkle(340, 300, .6, '#F2C46D') + sparkle(60, 80, .6)), { par: 'xMidYMid meet' });
  };

  /* ---------- 404: a signpost in a sparkling empty room, the cat and a lost dust bunny (400x260) ---------- */
  const lost = () => svg(400, 260, paint(R(0, 0, 400, 200, '#F1E7D6') + R(0, 200, 400, 60, '#D9B48A') + R(0, 196, 400, 6, '#B07C4D'),
    soft(P('M40 200C20 150 60 70 160 60S340 60 360 140 340 200 300 200Z', '#E3EEF6'))
    + R(250, 40, 100, 120, '#FFFFFF', 4) + R(260, 50, 80, 100, '#CFE3F2') + R(297, 50, 6, 100, '#FFFFFF') + R(260, 96, 80, 5, '#FFFFFF') + P('M260 132Q290 116 340 126V150H260Z', '#A9CBA1')
    + R(150, 70, 10, 140, '#8A5A3B', 3) + P('M100 84h92l16 14-16 14h-92Z', '#E8907A') + P('M210 120h-92l-16 14 16 14h92Z', '#9DBF9A')
    + L('M112 98h60M130 134h60') + P('M136 214l18-8 6 10-18 6Z', '#6B4A33')
    + catSit(230, 214, 1, '#E3A062') + P('M60 214l40-150h6l-36 150Z', '#C9A06A') + P('M56 214q-10-26 6-40l20 6q8 18-4 36Z', '#E6C27A') + L('M60 190l-4 22M68 188l-2 24M76 190l2 22')
    + E(340, 222, 20, 13, '#B9B2A6') + E(330, 214, 10, 8, '#C9C2B6') + E(352, 214, 9, 7, '#C9C2B6') + C(334, 220, 2.6, '#3B3029') + C(346, 220, 2.6, '#3B3029') + L('M335 229q5 3 10 0', 'thin'),
    sparkle(120, 50, .8) + sparkle(220, 170, .6, '#F2C46D') + sparkle(370, 60, .6) + sparkle(30, 120, .5, '#F2C46D')), { par: 'xMidYMid meet' });
  /* ---------- offline: a cloud with an unplugged cable (200x140) ---------- */
  const offline = () => svg(200, 140, paint(R(0, 0, 200, 140, '#FBF6EC'),
    soft(P('M30 110C6 84 16 34 64 24S156 10 178 44 186 112 140 122 50 132 30 110Z', '#F7E3DA'))
    + E(100, 56, 46, 26, '#FFFFFF') + E(70, 64, 30, 20, '#FFFFFF') + E(130, 64, 32, 20, '#FFFFFF') + E(100, 74, 56, 12, '#E8EFF6')
    + C(86, 60, 3, '#3B3029') + C(112, 60, 3, '#3B3029') + L('M92 72q8-6 16 0') + P('M128 44q6 8 0 12q-6-4 0-12Z', '#8DB4E4')
    + L('M100 86q-6 18-30 22') + R(56, 102, 16, 12, '#3E4C57', 3) + L('M58 114v8M68 114v8')
    + L('M130 120q10-10 24-6') + R(150, 108, 18, 14, '#E8907A', 3) + L('M168 112h8M168 118h8'),
    sparkle(30, 30, .5, '#F2C46D') + sparkle(176, 40, .45)), { par: 'xMidYMid meet' });

  /* ---------- hand-drawn icons (48x48) ---------- */
  const IC = {
    wallet: () => R(6, 15, 34, 24, '#9DBF9A', 5) + R(26, 21, 16, 11, '#F2C46D', 3) + C(32, 26.5, 2, '#3B3029') + C(15, 12, 6, '#F2C46D') + L('M13 12h4'),
    shield: () => P('M24 5l15 5v11c0 10-6 16-15 21-9-5-15-11-15-21V10Z', '#8DB4E4') + L('M16 23l6 6 10-11'),
    spray: () => P('M14 43V23q0-4 4-4h9v24Z', '#9DBF9A') + R(15, 10, 11, 9, '#3E4C57', 2) + P('M26 12h8l-2 4h-6Z', '#3E4C57') + L('M37 8l4-3M38 14h5M37 19l4 3'),
    cal: () => R(7, 10, 34, 31, '#FFFFFF', 5) + R(7, 10, 34, 10, '#E8907A', 4) + R(14, 6, 4, 8, '#3E4C57', 2) + R(30, 6, 4, 8, '#3E4C57', 2) + L('M15 31l5 5 10-10')
  };
  const icon = k => svg(48, 48, paint('', IC[k](), '', { wob: 'kw-wob-xs', line: 'kw-line-xs', dx: 1.1, dy: .9 }), { par: 'xMidYMid meet', noPaper: true, cls: 'kw-icon' });

  /* ---------- "tap a room" hint arrow ---------- */
  const hint = () => `<svg viewBox="0 0 140 120" class="kw-hint" aria-hidden="true" focusable="false"><g filter="url(#kw-line-s)" fill="none" stroke="#3B3029" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 8C56 4 96 34 106 102"/><path d="M93 91l13 13 5-17"/></g></svg>`;

  const API = { defs, paint, svg, sparkle, paper, P, R, C, E, L, G, soft, pot, plantLeaves, catSit,
    scene: (k, dirty, live) => (!live && window.KR_SCENES && window.KR_SCENES.indexOf(k) >= 0) ? sceneFile(k, !!dirty) : sceneImg(k, !!dirty), SCENES: Object.keys(SC),
    get(name) {
      const m = name.split('-');
      if (m[0] === 'svc' && SV[m[1]]) return SV[m[1]]();
      if (m[0] === 'step' && ST[m[1]]) return ST[m[1]]();
      if (m[0] === 'ex' && EX[m[1]]) return EX[m[1]]();
      if (m[0] === 'i' && IC[m[1]]) return icon(m[1]);
      if (m[0] === 'scene') return API.scene(m[1], m[2] === 'before');
      if (name === 'feat') return feat();
      if (name === 'final') return final();
      if (name === 'hint') return hint();
      if (name === 'lost') return lost();
      if (name === 'offline') return offline();
      return '';
    } };
  window.KR_ART = API;
})();
