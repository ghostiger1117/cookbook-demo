/* Ingredient maths: reading a typed line, scaling, nutrition, and grocery totals. No DOM in here. */
const Core = (() => {
  const FR = { '¼': .25, '½': .5, '¾': .75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': .125, '⅜': .375, '⅝': .625, '⅞': .875 };
  const VOL = { cup: 1, tbsp: 1 / 16, tsp: 1 / 48, pinch: 1 / 768, ml: 1 / 240, l: 1000 / 240 };
  const WT = { g: 1, kg: 1000, oz: 28.35, lb: 453.6 };
  const UNITS = { cup: 'cup', cups: 'cup', tablespoon: 'tbsp', tablespoons: 'tbsp', tbsp: 'tbsp', tbs: 'tbsp', tb: 'tbsp', teaspoon: 'tsp', teaspoons: 'tsp', tsp: 'tsp', pinch: 'pinch', pinches: 'pinch', ml: 'ml', l: 'l', g: 'g', gram: 'g', grams: 'g', kg: 'kg', oz: 'oz', ounce: 'oz', ounces: 'oz', lb: 'lb', lbs: 'lb', pound: 'lb', pounds: 'lb', clove: 'clove', cloves: 'clove', can: 'can', cans: 'can', sprig: 'sprig', sprigs: 'sprig', slice: 'slice', slices: 'slice', stick: 'stick', sticks: 'stick' };

  const words = CATALOGUE.flatMap(i => i.words.map(w => [new RegExp(`\\b${w}\\b`, 'i'), i, w.length])).sort((a, b) => b[2] - a[2]);
  const cache = new Map();

  /* "1½ cups flour, sifted" -> { q: 1.5, unit: 'cup', rest: 'flour, sifted', item } */
  function parse(text) {
    if (cache.has(text)) return cache.get(text);
    let s = text.trim(), q = null, m;
    if ((m = s.match(/^(\d+)\s*([¼½¾⅓⅔⅛⅜⅝⅞])/))) q = +m[1] + FR[m[2]];
    else if ((m = s.match(/^([¼½¾⅓⅔⅛⅜⅝⅞])/))) q = FR[m[1]];
    else if ((m = s.match(/^(\d+)\s+(\d+)\/([1-9]\d*)/))) q = +m[1] + m[2] / m[3];
    else if ((m = s.match(/^(\d+)\/([1-9]\d*)/))) q = m[1] / m[2];
    else if ((m = s.match(/^\d+(\.\d+)?/))) q = +m[0];
    if (m) s = s.slice(m[0].length).trim();
    let unit = '';
    if (q !== null && (m = s.match(/^([a-z]+)\.?(?=\s|$)/i)) && UNITS[m[1].toLowerCase()]) { unit = UNITS[m[1].toLowerCase()]; s = s.slice(m[0].length).trim(); }
    /* look before the comma first, so "flour, plus butter for the pan" is flour */
    const find = t => (words.find(([re]) => re.test(t)) || [])[1];
    const r = { q, unit, rest: s, item: find(s.split(',')[0]) || find(s) || null };
    if (cache.size > 2000) cache.clear();
    cache.set(text, r);
    return r;
  }

  function grams({ q, unit, item }) {
    if (q === null || !item) return null;
    if (WT[unit]) return q * WT[unit];
    if (VOL[unit]) return item.cup ? q * VOL[unit] * item.cup : null;
    return item.each ? q * item.each : null;
  }

  function num(q) {
    if (q >= 10) return String(Math.round(q));
    const steps = [[0, ''], [.125, '⅛'], [.25, '¼'], [1 / 3, '⅓'], [.5, '½'], [2 / 3, '⅔'], [.75, '¾'], [1, '']];
    let w = Math.floor(q), f = q - w;
    const best = steps.reduce((a, b) => Math.abs(b[0] - f) < Math.abs(a[0] - f) ? b : a);
    if (best[0] === 1) w++;
    if (!w && !best[1]) return '⅛';
    return (w || '') + best[1];
  }
  const plural = (u, q) => ['cup', 'clove', 'can', 'sprig', 'slice', 'stick'].includes(u) && q > 1.01 ? u + 's' : u === 'pinch' && q > 1.01 ? 'pinches' : u;
  const round = g => g >= 100 ? Math.round(g / 5) * 5 : Math.max(1, Math.round(g));

  /* a volume in whichever spoon or cup reads best */
  function volume(cups, metric, item) {
    if (metric && cups >= .24) return item?.flags.includes('l') || !item?.cup ? `${round(cups * 240)} ml` : `${round(cups * item.cup)} g`;
    if (cups >= .24) return `${num(cups)} ${plural('cup', cups)}`;
    if (cups >= .06) return `${num(cups * 16)} tbsp`;
    return `${num(cups * 48)} tsp`;
  }
  const weight = (g, metric) => metric ? (g >= 1000 ? `${+(g / 1000).toFixed(2)} kg` : `${round(g)} g`) : g >= 453 ? `${+(g / 453.6).toFixed(2)} lb` : `${num(g / 28.35)} oz`;

  /* amount text for one line at a given scale */
  function amount(p, factor, metric) {
    if (p.q === null) return '';
    const q = p.q * factor;
    if (p.unit === 'pinch') return `${num(q)} ${plural('pinch', q)}`;
    if (VOL[p.unit] && (metric || factor !== 1 || p.unit === 'ml' || p.unit === 'l')) return volume(q * VOL[p.unit], metric, p.item);
    if (WT[p.unit] && metric) return weight(q * WT[p.unit], true);
    if (WT[p.unit]) return `${num(q)} ${p.unit}`;
    return `${num(q)}${p.unit ? ' ' + plural(p.unit, q) : ''}`;
  }

  const ingredients = r => r.sections.filter(s => s.type === 'ingredients').flatMap(s => s.lines).filter(l => l.t.trim()).map(l => parse(l.t));

  /* per serving, plus the names we could not price up */
  function nutrition(r) {
    const t = [0, 0, 0, 0], missing = [];
    for (const p of ingredients(r)) {
      const g = grams(p);
      if (g === null) { if (p.rest) missing.push(p.rest); continue; }
      p.item.nut.forEach((v, i) => { t[i] += v * g / 100; });
    }
    const [kcal, protein, fat, carbs] = t.map(v => v / (r.servings || 1));
    return { kcal, protein, fat, carbs, missing };
  }

  /* add up the same ingredient across recipes and work out packages */
  function groceries(list, metric) {
    const by = new Map();
    for (const { recipe, servings } of list) {
      for (const p of ingredients(recipe)) {
        const name = p.item?.name || p.rest.split(',')[0];
        if (!name) continue;
        const e = by.get(name) || { name, item: p.item, aisle: p.item?.aisle || 'Other', vol: 0, wt: 0, n: 0, unit: '', g: 0, from: new Set() };
        const f = servings / (recipe.servings || 1);
        if (p.q !== null) {
          if (VOL[p.unit]) e.vol += p.q * f * VOL[p.unit]; else if (WT[p.unit]) e.wt += p.q * f * WT[p.unit]; else { e.n += p.q * f; e.unit = p.unit; }
          e.g += (grams(p) || 0) * f;
        }
        e.from.add(recipe.title);
        by.set(name, e);
      }
    }
    return [...by.values()].map(e => {
      const need = [e.n && `${num(e.n)}${e.unit ? ' ' + plural(e.unit, e.n) : ''}`, e.vol && volume(e.vol, metric, e.item), e.wt && weight(e.wt, metric)].filter(Boolean).join(' + ');
      let buy = '', spare = 0;
      if (e.item?.pkgG && e.g) { const n = Math.ceil(e.g / e.item.pkgG - .001); buy = `${n} × ${e.item.pkg}`; spare = 1 - e.g / (n * e.item.pkgG); }
      else if (e.item?.each && e.g) buy = `${Math.ceil(e.g / e.item.each - .001)} loose`;
      return { ...e, need, buy, spare, from: [...e.from] };
    }).sort((a, b) => a.name.localeCompare(b.name));
  }

  /* ingredients that contradict the recipe's dietary tags */
  function conflicts(r) {
    const items = [...new Set(ingredients(r).map(p => p.item).filter(Boolean))];
    return r.tags.filter(t => DIET_RULES[t]).map(tag => ({ tag, items: items.filter(i => [...DIET_RULES[tag]].some(f => i.flags.includes(f))) })).filter(c => c.items.length);
  }

  /* flat list of lines, for comparing two versions */
  const flat = r => [`Title: ${r.title}`, `Servings: ${r.servings}`, `Time: ${r.mins} min`, `Tags: ${r.tags.join(', ')}`, ...r.sections.flatMap(s => s.type === 'notes' ? [`${s.title}: ${s.text}`] : s.lines.map(l => l.t + (l.n ? ` (*${l.n})` : '')))];
  const diff = (a, b) => { const x = flat(a), y = flat(b); return { gone: x.filter(l => !y.includes(l)), added: y.filter(l => !x.includes(l)) }; };

  return { parse, grams, num, amount, nutrition, groceries, conflicts, diff, ingredients };
})();
if (typeof module !== 'undefined') module.exports = Core;
