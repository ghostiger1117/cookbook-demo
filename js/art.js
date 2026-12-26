/* Illustrated dishes, drawn in code so the demo needs no photo licences.
   Every dish is a 200x200 top-down SVG; light comes from the top left. */
const Art = (() => {
  let uid = 0;
  const rng = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const c = (x, y, r, f, more = '') => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${f}" ${more}/>`;
  const p = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`;
  const line = (d, s, w, more = '') => p(d, 'none', `stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}`);
  const rect = (x, y, w, h, r, f, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${more}/>`;
  const at = (x, y, rot, inner, s = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)}) scale(${s})">${inner}</g>`;

  /* wobbly closed shape */
  const blob = (x, y, r, f, rand, more = '', sx = 1) => {
    const n = 9, pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, q = r * (0.84 + rand() * 0.3);
      pts.push([x + Math.cos(a) * q * sx, y + Math.sin(a) * q]);
    }
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2].map(v => v.toFixed(1)).join(' ');
    let d = `M${mid(pts[n - 1], pts[0])}`;
    pts.forEach((q, i) => { d += `Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${mid(q, pts[(i + 1) % n])}`; });
    return p(d + 'Z', f, more);
  };
  const inCircle = (n, R, rand, fn, cx = 100, cy = 100) => {
    let s = '';
    for (let i = 0; i < n; i++) {
      const a = rand() * 6.283, r = Math.sqrt(rand()) * R;
      s += fn(cx + Math.cos(a) * r, cy + Math.sin(a) * r, rand, i);
    }
    return s;
  };
  const inRect = (n, x, y, w, h, rand, fn) => {
    let s = '';
    for (let i = 0; i < n; i++) s += fn(x + rand() * w, y + rand() * h, rand, i);
    return s;
  };
  const clip = (shape, inner) => { const id = `a${++uid}`; return `<clipPath id="${id}">${shape}</clipPath><g clip-path="url(#${id})">${inner}</g>`; };

  /* garnish */
  const leaf = (x, y, rot, s = 1, f = '#3f8f3a') => at(x, y, rot, p('M0 -11C9 -7 9 6 0 12C-9 6 -9 -7 0 -11Z', f) + p('M0 -11C9 -7 9 6 0 12Z', '#2c6f2d') + line('M0 -8V9', '#8cc56f', 1), s);
  const berry = (x, y, r = 6) => c(x + 1, y + 2, r, '#00000022') + c(x, y, r, '#3d4f9c') + c(x, y, r * .4, '#26336f') + c(x - r * .35, y - r * .4, r * .22, '#a9b6ea');
  const lemon = (x, y, r = 13) => c(x + 1, y + 2, r, '#00000022') + c(x, y, r, '#f5c92e') + c(x, y, r * .84, '#fff6cf') + [0, 60, 120, 180, 240, 300].map(a => at(x, y, a, p(`M0 -2L${r * .32} ${-r * .72}Q0 ${-r * .9} ${-r * .32} ${-r * .72}Z`, '#f9d94f'))).join('');
  const tomato = (x, y, r = 11) => c(x + 1, y + 2, r, '#00000022') + c(x, y, r, '#d5362b') + c(x, y, r * .78, '#ee6a55') + [0, 120, 240].map(a => at(x, y, a, `<ellipse cx="0" cy="${-r * .4}" rx="${r * .22}" ry="${r * .28}" fill="#ffd9a0"/>`)).join('');

  /* vessels */
  const shadow = (x, y, r) => c(x + 5, y + 8, r, '#12305a', 'opacity=".22"');
  const plate = (rim = '#1f4e8c') => shadow(100, 100, 92) + c(100, 100, 92, '#fff') + c(100, 100, 86, 'none', `stroke="${rim}" stroke-width="3"`) + c(102, 103, 66, '#dfe7f1') + c(100, 100, 65, '#f6f9fc');
  const bowl = (col, fill) => shadow(100, 100, 90) + c(100, 100, 90, col) + c(100, 100, 82, '#fff') + c(100, 100, 76, '#00000030') + c(102, 103, 75, fill);
  const baker = col => rect(14, 40, 182, 136, 22, '#12305a', 'opacity=".22"') + rect(2, 78, 24, 46, 12, col) + rect(174, 78, 24, 46, 12, col) + rect(12, 32, 176, 136, 22, col) + rect(19, 39, 162, 122, 17, '#fff') + rect(24, 44, 152, 112, 13, '#00000033');
  const board = () => rect(18, 30, 174, 148, 16, '#12305a', 'opacity=".22"') + rect(13, 22, 174, 148, 16, '#c98d4f') + line('M30 48H170M24 82H176M30 116H168M26 146H172', '#b57a3e', 1.5) + c(172, 38, 5, '#8f5c2b');

  const cheesy = seed => {
    const r = rng(seed);
    return clip(rect(26, 47, 148, 108, 12, '#000'),
      rect(26, 47, 148, 108, 0, '#c93a24') +
      inRect(15, 32, 52, 136, 98, r, (x, y) => blob(x, y, 13 + r() * 9, '#ffe08a', r)) +
      inRect(11, 34, 54, 130, 92, r, (x, y) => blob(x, y, 8 + r() * 6, '#fff1bd', r)) +
      inRect(16, 30, 50, 140, 100, r, (x, y) => blob(x, y, 3 + r() * 4, '#c9772b', r, 'opacity=".8"')));
  };

  const D = {
    oats: () => { const r = rng(11); return bowl('#d5362b', '#f6ead2') +
      inCircle(70, 66, r, (x, y) => at(x, y, r() * 180, `<ellipse rx="4.6" ry="2.8" fill="${r() > .5 ? '#dfc391' : '#ead7ae'}"/>`)) +
      [[64, 72], [80, 56], [100, 50]].map(([x, y], i) => c(x + 1, y + 3, 14, '#00000022') + c(x, y, 14, '#f7dc7e') + c(x, y, 11, '#fff3c4') + [0, 120, 240].map(a => at(x, y, a + i * 20, `<ellipse cy="-4" rx="1.2" ry="2" fill="#a98a4a"/>`)).join('')).join('') +
      [[122, 118], [136, 108], [128, 132], [112, 132], [142, 124], [104, 118], [119, 146]].map(([x, y]) => berry(x, y, 8)).join('') + leaf(92, 134, 50, 1); },
    pancakes: () => plate() + [[104, 110], [98, 104], [102, 97]].map(([x, y]) => c(x + 2, y + 5, 50, '#8a4c16') + c(x, y, 50, '#eebd6d') + c(x, y, 44, '#d0883a')).join('') +
      p('M74 84C84 66 126 66 134 88C140 104 132 112 134 128C134 136 126 136 126 128C124 116 114 122 110 116C98 110 92 124 90 140C88 148 80 146 81 138C84 116 66 104 74 84Z', '#8f3d10', 'opacity=".85"') +
      at(103, 92, 14, rect(-12, -10, 26, 24, 3, '#e5b93c') + rect(-13, -13, 26, 24, 3, '#ffe88f')) +
      [[52, 62], [44, 78], [60, 48], [150, 146], [138, 156]].map(([x, y]) => berry(x, y, 8)).join(''),
    chickenparm: () => { const r = rng(5); return plate('#d5362b') +
      c(134, 92, 33, '#d9ab48') + [30, 25, 20, 15, 10, 5].map((q, k) => c(134 - (k % 2), 91, q, 'none', `stroke="${k % 2 ? '#e2b856' : '#f6da8e'}" stroke-width="4"`)).join('') + line('M108 74Q134 56 160 82M112 112Q140 126 162 102', '#f6da8e', 4) +
      blob(83, 106, 43, '#8f4f17', r, '', .92) + blob(80, 101, 42, '#d28a3a', r, '', .92) + blob(80, 100, 31, '#c7341f', r) + blob(80, 98, 24, '#fff0b8', r) + blob(74, 92, 9, '#dfa04a', r) + blob(90, 106, 6, '#dfa04a', r) +
      leaf(82, 97, 30, 1.1) + leaf(94, 90, 95, .9) + blob(136, 90, 11, '#c7341f', r); },
    lasagna: () => baker('#1f4e8c') + cheesy(23) + line('M75 48V154M125 48V154M27 101H173', '#9d2616', 2.5, 'opacity=".55"') + leaf(98, 92, 20, 1.3) + leaf(112, 104, 100, 1.1) + leaf(88, 108, -60, 1.1),
    pastabake: () => { const r = rng(31); return baker('#d5362b') + cheesy(8) +
      clip(rect(26, 47, 148, 108, 12, '#000'), inRect(34, 34, 54, 132, 92, r, (x, y) => at(x, y, r() * 180, rect(-9, -4, 18, 8, 3, '#b97b26') + rect(-9, -5, 18, 8, 3, '#f3cf77') + `<ellipse cx="9" cy="-1" rx="2" ry="3.4" fill="#a8671c"/>`))) + leaf(70, 80, 40) + leaf(130, 112, -30); },
    beans: () => { const r = rng(17); return plate() + inCircle(34, 40, r, (x, y) => at(x, y, -35 + r() * 50, line('M-26 2Q0 -8 26 2', '#2c6f2d', 8) + line('M-25 0Q0 -10 25 0', r() > .5 ? '#5da845' : '#4b9a3c', 6))) +
      inCircle(16, 42, r, (x, y) => at(x, y, r() * 180, `<ellipse rx="6" ry="3.4" fill="#f2dcae" stroke="#c9974c"/>`)) + lemon(146, 138, 15); },
    mash: () => { const r = rng(3); return bowl('#1f4e8c', '#f7e3a4') + blob(98, 98, 62, '#fdf0c2', r) + line('M100 58C142 58 146 138 98 140C56 140 58 76 98 78C128 80 126 122 98 121C80 120 80 97 97 97', '#e8cc7c', 6) +
      p('M84 90Q104 78 116 94Q124 112 104 114Q82 112 84 90Z', '#ffd33d', 'opacity=".75"') + at(100, 98, 20, rect(-10, -9, 20, 18, 3, '#ffe88f')) + inCircle(24, 58, r, (x, y) => at(x, y, r() * 180, rect(-3, -1, 6, 2.4, 1, '#4b9a3c'))); },
    brownies: () => { const r = rng(41); let s = board(); for (let i = 0; i < 9; i++) { const x = 34 + (i % 3) * 45, y = 32 + ((i / 3) | 0) * 43; if (i === 8) { s += inRect(9, x + 4, y + 4, 28, 26, r, (a, b) => c(a, b, 1.6, '#4c2413')); continue; }
      s += rect(x + 2, y + 4, 39, 37, 4, '#2a1108') + rect(x, y, 39, 37, 4, '#5b2c18') + line(`M${x + 6} ${y + 10}l9 5l8 -6l9 7M${x + 8} ${y + 25}l10 -4l12 6`, '#7c432a', 1.6) + c(x + 28, y + 22, 3, '#2a1108') + c(x + 10, y + 18, 2.4, '#2a1108'); } return s; },
    crumble: () => { const r = rng(9); return shadow(100, 100, 90) + c(100, 100, 90, '#d5362b') + c(100, 100, 80, '#fff') + c(100, 100, 74, '#c9812c') + inCircle(95, 66, r, (x, y) => blob(x, y, 5 + r() * 5, ['#e8bd74', '#dba654', '#f3d49a'][(r() * 3) | 0], r)) +
      [[70, 74, 20], [122, 70, 120], [128, 126, 200], [78, 130, 300]].map(([x, y, a]) => at(x, y, a, p('M-16 0A16 16 0 0 1 16 0Q0 6 -16 0Z', '#c5392c') + p('M-14 1A14 14 0 0 1 14 1Q0 6 -14 1Z', '#fbe7ac'))).join('') + c(102, 103, 23, '#00000022') + blob(100, 99, 23, '#fffaf0', r) + line('M90 92Q98 84 108 90', '#e9dcc3', 3); },
    curry: () => { const r = rng(29); return bowl('#ffd35c', '#e58a1f') + clip(c(102, 103, 75, '#000'), p('M20 20H96C70 70 118 120 84 190H20Z', '#fffdf6') + inRect(80, 28, 30, 60, 140, r, (x, y) => at(x, y, r() * 180, `<ellipse rx="4.5" ry="1.7" fill="#e6e1d2"/>`)) + line('M112 60Q150 74 156 116M106 146Q140 150 156 128', '#f6b45a', 5, 'opacity=".7"')) +
      inRect(17, 104, 56, 52, 88, r, (x, y) => c(x + 1, y + 2, 7.5, '#a85a10') + c(x, y, 7.5, '#f1cf8c') + c(x - 2, y - 2, 2, '#fff3d1')) + [[118, 82, 30], [142, 104, 80], [116, 128, -30]].map(q => leaf(...q, .85)).join('') + leaf(74, 60, -20, .7); },
    tacos: () => { const r = rng(13); return board() + [52, 100, 148].map(x => at(x, 98, 0, p('M-19 58C-34 20 -34 -20 -19 -58Q0 -66 19 -58C34 -20 34 20 19 58Q0 66 -19 58Z', '#c78a2c') + p('M-22 54C-34 20 -34 -20 -22 -56Q-2 -64 16 -56C30 -20 30 20 16 56Q-2 62 -22 54Z', '#f6d27f') + inRect(16, -16, -44, 26, 88, r, (a, b) => at(a, b, r() * 180, line('M-9 0Q0 -5 9 0', '#a34a93', 3))) + inRect(14, -15, -46, 24, 92, r, (a, b) => `<ellipse cx="${a}" cy="${b}" rx="4.6" ry="3.4" fill="#2b1a22"/>`) + [-32, 0, 32].map(b => at(-3, b, 20, p('M-12 4Q0 -14 12 4Q0 -2 -12 4Z', '#cfe08a') + line('M-12 4Q0 -14 12 4', '#4b7d2c', 2.4))).join(''))).join(''); },
    soup: () => bowl('#1f4e8c', '#d8412a') + line('M66 84C76 58 132 60 138 96C142 132 84 142 78 112C76 92 112 84 118 104', '#ffe9cf', 6) + c(72, 130, 5, '#f07a4f') + c(140, 134, 4, '#f07a4f') + c(134, 66, 4, '#f07a4f') + leaf(96, 102, 30, 1.5) + leaf(112, 92, 100, 1.3) + leaf(100, 118, 170, 1.1),
    bananabread: () => { const r = rng(21); return board() + rect(32, 54, 86, 92, 14, '#5e3211') + rect(30, 48, 86, 92, 14, '#a9632a') + p('M40 92Q56 80 72 93T108 90', 'none', 'stroke="#e2b16d" stroke-width="7" stroke-linecap="round"') + [126, 148].map((x, i) => at(x, 94 + i * 6, 6 + i * 6, rect(0, -44, 18, 90, 7, '#8a4c1c') + rect(-3, -46, 18, 90, 7, '#e8c283') + inRect(8, 1, -36, 9, 70, r, (a, b) => c(a, b, 2, '#8a5526')))).join('') + inRect(7, 36, 56, 72, 74, r, (a, b) => blob(a, b, 5, '#7b4419', r)); },
    cookies: () => { const r = rng(37); return rect(13, 30, 180, 148, 12, '#12305a', 'opacity=".22"') + rect(8, 22, 184, 148, 12, '#8fa3ba') + rect(15, 29, 170, 134, 8, '#c3d0de') + [[50, 62], [102, 58], [154, 64], [48, 124], [100, 130], [152, 126]].map(([x, y]) => blob(x + 2, y + 5, 25, '#5f7590', r) + blob(x, y, 25, '#c9853b', r) + blob(x - 1, y - 1, 21, '#e2a85c', r) + inCircle(8, 17, r, (a, b) => c(a, b, 3.4, '#4c2413') + c(a - 1, b - 1, 1, '#8b5236'), x, y)).join(''); },
    roast: () => { const r = rng(4); return `<ellipse cx="105" cy="109" rx="95" ry="78" fill="#12305a" opacity=".22"/><ellipse cx="100" cy="100" rx="95" ry="78" fill="#1f4e8c"/><ellipse cx="100" cy="100" rx="87" ry="70" fill="#fff"/>` +
      [[32, 88], [166, 84], [150, 148], [52, 148]].map(q => lemon(...q, 14)).join('') + [[40, 116, 70], [160, 114, -60], [100, 160, 90], [60, 54, 60], [140, 52, -50]].map(([x, y, a]) => at(x, y, a, line('M0 -20V20M0 -10l-7 -6M0 -10l7 -6M0 0l-7 -6M0 0l7 -6M0 10l-7 -6M0 10l7 -6', '#3f8f3a', 3))).join('') +
      p('M100 42C134 42 146 74 140 104C136 134 118 146 100 146C82 146 64 134 60 104C54 74 66 42 100 42Z', '#8a4715') + p('M100 38C132 38 143 70 137 98C133 127 116 138 100 138C84 138 67 127 63 98C57 70 68 38 100 38Z', '#cf8330') +
      p('M68 108C50 116 56 146 84 142C98 138 94 112 84 106Z', '#b96a22') + p('M132 108C150 116 144 146 116 142C102 138 106 112 116 106Z', '#b96a22') + c(82, 148, 6, '#f7ead0') + c(118, 148, 6, '#f7ead0') + line('M78 66Q84 50 98 50', '#f0b767', 6) + line('M100 60V104', '#a95d1c', 2.5) + inCircle(18, 34, r, (x, y) => c(x, y, 1.4, '#5b3413'), 100, 84); },
    salad: () => { const r = rng(19); return bowl('#d5362b', '#a9cf6d') + inCircle(20, 58, r, (x, y) => blob(x, y, 15, ['#5da845', '#7cbd55', '#99cf6b'][(r() * 3) | 0], r)) +
      [[66, 74], [136, 82], [98, 146], [58, 118]].map(([x, y]) => c(x + 1, y + 2, 14, '#00000022') + c(x, y, 14, '#4b9a3c') + c(x, y, 11.5, '#d9efae') + c(x, y, 5, '#c1e08c')).join('') + [[96, 60], [142, 122], [76, 144], [112, 116]].map(q => tomato(...q, 13)).join('') +
      [[84, 96, 12], [116, 88, 40], [92, 122, -20], [124, 144, 30], [60, 96, 60]].map(([x, y, a]) => at(x, y, a, rect(-8, -6, 18, 16, 2, '#cfd6de') + rect(-9, -9, 18, 16, 2, '#fff'))).join('') + [[104, 74], [130, 104], [74, 110], [110, 132]].map(([x, y]) => c(x, y, 6.5, '#3b2540') + c(x, y, 2.4, '#a9cf6d')).join(''); },
    blank: () => plate() + line('M72 62V138M64 62V82Q72 92 80 82V62', '#8fa3ba', 5) + p('M122 60C138 72 134 100 124 104V60Z', '#8fa3ba') + line('M124 62V138', '#8fa3ba', 5)
  };
  return {
    dish: (kind, label = '') => `<svg class="dish" viewBox="0 0 200 200" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${(D[kind] || D.blank)()}</svg>`,
    spoon: () => `<svg viewBox="0 0 80 460" aria-hidden="true"><g opacity=".22" transform="translate(9 10)"><ellipse cx="40" cy="62" rx="31" ry="54" fill="#12305a"/><rect x="33" y="100" width="14" height="350" rx="7" fill="#12305a"/></g><rect x="33" y="100" width="14" height="350" rx="7" fill="#c98d4f"/><rect x="41" y="100" width="6" height="350" rx="3" fill="#a96f35"/><ellipse cx="40" cy="62" rx="31" ry="54" fill="#c98d4f"/><ellipse cx="42" cy="64" rx="22" ry="42" fill="#a96f35"/><ellipse cx="44" cy="68" rx="18" ry="35" fill="#b97e42"/></svg>`,
    pin: () => `<svg class="pin" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 2l7 7-3 1-3.5 3.5L16 18l-2 2-4.6-4.6L3 21l5.6-6.4L4 10l2-2 4.5.5L14 5z" fill="currentColor"/></svg>`,
    kinds: Object.keys(D)
  };
})();
