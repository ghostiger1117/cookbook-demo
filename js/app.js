/* Cookbook.com demo: hash routes, views and actions. State lives in localStorage. */
(() => {
  const KEY = 'cookbook-demo-v1';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = o => JSON.parse(JSON.stringify(o));
  const newId = () => 'x' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const time = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} hr${m % 60 ? ` ${m % 60} min` : ''}`;
  const date = t => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  let state;
  try { state = JSON.parse(localStorage.getItem(KEY)); } catch { /* private mode or damaged data: start fresh */ }
  if (!state?.recipes) state = seedState();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* demo still works without storage */ } };

  /* things that need not survive a reload */
  const ui = { scale: {}, drafts: {}, open: {}, shut: {}, noteAt: null, search: { q: '', tags: [], book: '' }, cook: null, tour: -1, checked: new Set() };

  /* ---------- lookups ---------- */
  const book = id => state.books.find(b => b.id === id);
  const placeOf = rid => { for (const b of state.books) for (const c of b.chapters) if (c.recipes.includes(rid)) return { b, c }; return null; };
  const booksSorted = () => [...state.books].sort((a, b) => b.pinned - a.pinned);
  const count = b => b.chapters.reduce((n, c) => n + c.recipes.length, 0);
  const metric = () => state.settings.units === 'metric';
  const shelved = () => state.books.flatMap(b => b.chapters.flatMap(c => c.recipes.map(id => ({ r: state.recipes[id], b, c }))));
  const route = () => {
    const [path, qs = ''] = location.hash.replace(/^#\/?/, '').split('?');
    return { seg: path.split('/').map(s => { try { return decodeURIComponent(s); } catch { return s; } }), q: new URLSearchParams(qs) };
  };
  const go = hash => { if (location.hash === hash) render(true); else location.hash = hash; };

  /* ---------- shared pieces ---------- */
  const btn = (label, act, data = {}, cls = 'btn') => `<button type="button" class="${cls}" data-act="${act}" ${Object.entries(data).map(([k, v]) => `data-${k}="${h(v)}"`).join(' ')}>${label}</button>`;
  const tagLinks = tags => tags.map(t => `<a class="tag" href="#/search?tags=${encodeURIComponent(t)}">${h(t)}</a>`).join('');
  const stepper = (label, value, act, data = {}) => `<div class="stepper" role="group" aria-label="${h(label)}">${btn('−', act, { ...data, d: -1 }, 'round" aria-label="Fewer ' + h(label.toLowerCase()))}<output aria-live="polite">${value}</output>${btn('+', act, { ...data, d: 1 }, 'round" aria-label="More ' + h(label.toLowerCase()))}</div>`;
  const card = r => `<a class="card" href="#/recipe/${h(r.id)}">${Art.dish(r.art)}<strong>${h(r.title)}</strong><span>${time(r.mins)}, serves ${r.servings}</span></a>`;
  const crumbs = parts => `<nav class="crumbs" aria-label="Breadcrumb"><div class="wrap">${parts.map(([t, u], i) => `${i ? '<span aria-hidden="true">–</span>' : ''}${u ? `<a href="${h(u)}">${h(t)}</a>` : `<span aria-current="page">${h(t)}</span>`}`).join('')}</div></nav>`;
  const missing = what => `<div class="wrap empty-page">${Art.dish('blank')}<h1>That ${what} isn’t here</h1><p>It may have been removed, or the demo was reset.</p><a class="btn" href="#/me">Go to your cookbooks</a></div>`;
  const facts = n => `<dl class="facts"><div><dt>Calories</dt><dd>${Math.round(n.kcal)}</dd></div><div><dt>Protein</dt><dd>${Math.round(n.protein)} g</dd></div><div><dt>Fat</dt><dd>${Math.round(n.fat)} g</dd></div><div><dt>Carbs</dt><dd>${Math.round(n.carbs)} g</dd></div></dl>`;
  const factsNote = n => n.missing.length ? `<p class="small">Not counted: ${h(n.missing.join(', '))}.</p>` : '';

  /* ---------- views ---------- */
  const V = {};

  V.home = () => {
    const b = booksSorted()[0], m = state.menus[0], all = shelved().map(x => x.r);
    const picks = ['chicken-parmesan', 'blueberry-pancakes', 'chickpea-curry', 'greek-salad'].map(i => state.recipes[i]).filter(Boolean);
    return `<section class="hero"><div class="cloth-spoon">${Art.spoon()}</div><div class="spread">
      <div class="leaf-l"><h1>Every recipe you love, in one cookbook</h1>
        <p>Write them down, find them fast, and cook them for two or for twenty.</p>
        <form data-form="find" class="find"><label class="vh" for="home-q">Search your recipes</label><input id="home-q" name="q" type="search" placeholder="Try “spinach” or “lasagna”"><button class="btn red">Search</button></form>
        ${b ? `<a class="btn ghost" href="#/book/${h(b.id)}">Open ${h(b.name)}</a>` : ''}</div>
      <div class="leaf-r">${Art.dish('lasagna', 'A baked lasagna topped with basil')}<p class="hand">Rest 15 minutes before cutting!</p></div>
    </div></section>
    <section class="wrap sect"><div class="head"><h2>From your kitchen</h2><a href="#/search">See all ${all.length} recipes</a></div><div class="cards">${picks.map(card).join('')}</div></section>
    <section class="find-band"><div class="wrap sect"><h2>What are you in the mood for?</h2><div class="tagsets">${Object.entries(TAGS).map(([g, ts]) => `<div><h3>${g}</h3><div class="chips">${tagLinks(ts)}</div></div>`).join('')}</div></div></section>
    <section class="wrap sect two">
      ${m ? `<div class="menu-tease"><h2>${h(m.name)}</h2><p>For ${plural(m.guests, 'guest')}</p><ul>${m.recipes.map(i => state.recipes[i]).filter(Boolean).map(r => `<li>${h(r.title)}</li>`).join('')}</ul><a class="btn" href="#/menu/${h(m.id)}">Open this menu</a></div>` : ''}
      <div><h2>Kitchen guides</h2><p>Techniques, substitutions and dietary basics to keep at your elbow.</p><ul class="guide-list">${['gluten-free', 'baking-swaps', 'searing', 'allergies'].map(i => GUIDES.find(g => g.id === i)).map(g => `<li><a href="#/guide/${g.id}">${Art.dish(g.art)}<span><strong>${g.name}</strong>${g.kind}</span></a></li>`).join('')}</ul></div>
    </section>`;
  };

  V.me = () => `<div class="band mist"><div class="wrap bar"><h1>Personal Page</h1><div class="acts">${btn('Settings', 'settings', {}, 'link')}<a class="link" href="#/search">Search</a></div></div></div>
    <div class="band sky"><div class="wrap"><h2 class="center big">My Cookbooks</h2></div></div>
    <div class="gingham"><div class="wrap shelf">${booksSorted().map(b => `<div class="cover-slot"><a class="cover" style="--c:${h(b.color)}" href="#/book/${h(b.id)}"><span class="label">${h(b.name)}<small>${plural(count(b), 'recipe')}</small></span>${Art.dish(b.art)}</a>${btn(Art.pin(), 'pin', { id: b.id }, `pinbtn" aria-pressed="${b.pinned}" aria-label="Pin ${h(b.name)}`)}</div>`).join('')}
      <div class="cover-slot">${btn('<span>+ Add Cookbook</span>', 'addBook', {}, 'cover add')}</div></div></div>
    <section class="wrap sect"><div class="head"><h2>Recently edited</h2></div><div class="cards">${shelved().map(x => x.r).sort((a, b) => b.history[0].at - a.history[0].at).slice(0, 4).map(card).join('')}</div></section>`;

  V.book = id => {
    const b = book(id);
    if (!b) return missing('cookbook');
    const open = c => ui.open[b.id + c.id] ?? c === (b.chapters.find(x => x.name === 'Mains') || b.chapters[0]);
    return `${crumbs([['Personal Page', '#/me'], [b.name]])}
    <div class="band sky"><div class="wrap bar mid"><h1>${h(b.name)}</h1><div class="acts">${btn('Settings', 'bookSettings', { id: b.id }, 'link')}<a class="link" href="#/search?book=${encodeURIComponent(b.id)}">Search</a></div></div></div>
    <div class="gingham"><div class="wrap contents-grid"><div class="cover static" style="--c:${h(b.color)}"><span class="label">${h(b.name)}<small>${plural(count(b), 'recipe')}</small></span>${Art.dish(b.art)}</div>
      <div class="paper contents">${b.chapters.map(c => `<section><h2><button type="button" data-act="chapter" data-id="${h(c.id)}" data-book="${h(b.id)}" aria-expanded="${open(c)}"><span class="pm" aria-hidden="true">${open(c) ? '−' : '+'}</span>${h(c.name)}<small>${c.recipes.length}</small></button></h2>
        ${open(c) ? `<ul>${c.recipes.map(i => state.recipes[i]).map(r => `<li><a href="#/recipe/${h(r.id)}">${Art.dish(r.art)}<span>${h(r.title)}</span><i aria-hidden="true"></i><span class="t">${time(r.mins)}</span></a></li>`).join('')}<li><a class="addrow" href="#/new/${encodeURIComponent(b.id)}/${encodeURIComponent(c.id)}">+ Add Recipe</a></li></ul>` : ''}</section>`).join('')}
        ${btn('+ Add Chapter', 'addChapter', { id: b.id }, 'addrow')}</div></div></div>`;
  };

  V.recipe = id => {
    const r = state.recipes[id];
    if (!r) return missing('recipe');
    const pl = placeOf(id), serves = ui.scale[id] || r.servings, f = serves / r.servings, n = Core.nutrition(r), bad = Core.conflicts(r);
    const g = Core.groceries([{ recipe: r, servings: serves }], metric());
    let star = 0;
    const stars = [];
    const mark = note => { if (!note) return ''; stars.push(note); return `<span class="star" title="${h(note)}">*${++star}</span>`; };
    const secs = r.sections.map(s => {
      if (s.type === 'notes') return '';
      const li = s.lines.filter(l => l.t.trim()).map((l, i) => {
        if (s.type === 'instructions') return `<li>${h(l.t)}${mark(l.n)}</li>`;
        const p = Core.parse(l.t), a = Core.amount(p, f, metric()), key = `${id}|${s.title}|${i}`;
        return `<li><label><input type="checkbox" data-check="${h(key)}" ${ui.checked.has(key) ? 'checked' : ''}><span>${a ? `<b>${h(a)}</b> ` : ''}${h(p.q === null ? l.t : p.rest)}${mark(l.n)}</span></label></li>`;
      }).join('');
      return `<section><h2>${h(s.title)}</h2>${s.type === 'instructions' ? `<ol>${li}</ol>` : `<ul class="ing">${li}</ul>`}</section>`;
    }).join('');
    const notes = r.sections.filter(s => s.type === 'notes');
    const swappable = [...new Set(Core.ingredients(r).map(p => p.item?.name))].filter(x => SWAPS[x]);
    return `${crumbs([...(pl ? [[pl.b.name, `#/book/${pl.b.id}`], [pl.c.name, `#/book/${pl.b.id}`]] : [['Personal Page', '#/me']]), [r.title]])}
    <div class="band sky"><div class="wrap"><div class="bar mid"><h1>${h(r.title)}</h1><div class="acts">${btn('Settings', 'recipeSettings', { id }, 'link')}</div></div>
      <div class="tagline"><span>Tags:</span>${tagLinks(r.tags) || 'none yet'}</div></div></div>
    <div class="wrap toolbar">${btn('Start cooking', 'cook', { id }, 'btn red')}<a class="btn" href="#/recipe/${h(id)}/edit">Edit</a>${btn('Read aloud', 'speak', { id })}${btn('Add to menu', 'toMenu', { id })}${btn('Edit history', 'history', { id })}${btn('Download', 'download', { id })}${btn('Print or save PDF', 'printRecipe', { id })}</div>
    <div class="wrap recipe-grid">
      <aside class="left"><section id="side-grocery"><h2>Grocery List</h2><ul class="mini">${g.map(e => `<li><strong>${h(e.name)}</strong><span>${h(e.buy || e.need || 'as needed')}</span></li>`).join('')}</ul>${btn('Add to grocery list', 'toGrocery', { id, s: serves })}</section>
        <section id="side-nutrition"><h2>Nutrition Info</h2><p class="small">Per serving, approximate</p>${facts(n)}${factsNote(n)}</section></aside>
      <article class="paper recipe-card"><div class="meta"><div id="scale"><span>Servings</span>${stepper('Servings', serves, 'scale', { id })}</div><div><span>Time</span><b>${time(r.mins)}</b></div><div><span>Units</span><div class="seg">${btn('US', 'units', { v: 'us' }, `" aria-pressed="${!metric()}`)}${btn('Metric', 'units', { v: 'metric' }, `" aria-pressed="${metric()}`)}</div></div></div>
        ${f !== 1 ? `<p class="scaled">Ingredients scaled from ${r.servings} to ${serves} servings. Cooking times may change. ${btn('Back to original', 'scale', { id, reset: 1 }, 'link')}</p>` : ''}
        ${secs || `<p>This recipe is empty. <a href="#/recipe/${h(id)}/edit">Add ingredients and instructions</a>.</p>`}</article>
      <aside class="right">${Art.dish(r.art, r.title)}
        ${stars.length || notes.length ? `<section class="notes"><h2>Notes</h2>${stars.map((s, i) => `<p class="hand">*${i + 1} ${h(s)}</p>`).join('')}${notes.map(s => `<p class="hand">${h(s.text)}</p>`).join('')}</section>` : ''}
        ${bad.map(c => `<section class="swap-note"><h2>${h(c.tag)} with swaps</h2><p>This recipe uses ${h(c.items.map(i => i.name.toLowerCase()).join(' and '))}.</p>${c.items.map(i => (SWAPS[i.name] || []).filter(s => [...DIET_RULES[c.tag]].some(x => i.flags.includes(x) && s[2].includes(x))).slice(0, 1).map(s => `<p><b>${h(i.name)}:</b> ${h(s[0])}, ${h(s[1])}</p>`).join('')).join('')}</section>`).join('')}
        ${swappable.length ? `<details><summary>Substitutions</summary>${swappable.map(x => `<p><b>${h(x)}:</b> ${SWAPS[x].map(s => `${h(s[0])}, ${h(s[1])}`).join('; ')}</p>`).join('')}</details>` : ''}</aside>
    </div>`;
  };

  /* create mode and edit mode share one editor */
  const getDraft = key => ui.drafts[key];
  const startDraft = seg => {
    if (seg[0] === 'new') {
      const b = book(seg[1]) || state.books[0], c = b?.chapters.find(x => x.id === seg[2]) || b?.chapters[0];
      if (!c) return null;
      ui.drafts.new ??= { key: 'new', back: `#/book/${b.id}`, r: { title: '', art: 'blank', servings: 4, mins: 30, tags: [], sections: [], history: [] } };
      Object.assign(ui.drafts.new, { b: b.id, c: c.id, back: `#/book/${b.id}` });
      return ui.drafts.new;
    }
    const r = state.recipes[seg[1]];
    if (!r) return null;
    return ui.drafts[r.id] ??= { key: r.id, back: `#/recipe/${r.id}`, r: clone(r) };
  };
  const TYPES = { ingredients: 'Ingredients', instructions: 'Instructions', notes: 'Notes' };
  const draftSide = d => {
    const r = d.r, n = Core.nutrition(r), g = Core.groceries([{ recipe: r, servings: r.servings }], metric()), bad = Core.conflicts(r);
    return `<section><h2>Grocery List</h2>${g.length ? `<ul class="mini">${g.map(e => `<li><strong>${h(e.name)}</strong><span>${h(e.buy || e.need || 'as needed')}</span></li>`).join('')}</ul>` : '<p class="small">Fills in as you add ingredients.</p>'}</section>
      <section><h2>Nutrition Info</h2><p class="small">Per serving, worked out from the ingredients</p>${facts(n)}${factsNote(n)}</section>
      ${bad.map(c => `<section class="swap-note"><h2>Check a tag</h2><p>Tagged ${h(c.tag)}, but uses ${h(c.items.map(i => i.name.toLowerCase()).join(' and '))}.</p></section>`).join('')}`;
  };
  const draftNotes = d => {
    const all = d.r.sections.filter(s => s.lines).flatMap(s => s.lines).filter(l => l.n);
    return `<h2>Notes</h2><p>Type next to an asterisk to add a note.</p>${all.map(l => `<p class="hand">*${h(l.n)}</p>`).join('')}`;
  };
  V.edit = seg => {
    const d = startDraft(seg);
    if (!d) return missing(seg[0] === 'new' ? 'chapter' : 'recipe');
    const r = d.r, isNew = d.key === 'new', pl = isNew ? { b: book(d.b), c: book(d.b).chapters.find(c => c.id === d.c) } : placeOf(d.key);
    const secs = r.sections.map((s, i) => {
      const shut = s.shut, name = s.title || TYPES[s.type];
      const one = s.type === 'ingredients' ? 'Ingredient' : 'Instruction';
      return `<section class="dash"><button type="button" class="fold" data-act="fold" data-i="${i}" aria-expanded="${!shut}" aria-label="${h(name)} section">&gt;</button>
        <div class="dash-head"><label class="vh" for="st${i}">Section name</label><input id="st${i}" class="sect-title" data-bind="sections.${i}.title" value="${h(s.title)}">${btn('Remove', 'rmSection', { i }, 'link')}</div>
        ${shut ? '' : s.type === 'notes' ? `<label class="vh" for="sn${i}">Notes</label><textarea id="sn${i}" data-bind="sections.${i}.text" rows="2" placeholder="Anything worth remembering">${h(s.text)}</textarea>` : `<ul>${s.lines.map((l, j) => `<li><div class="line"><span aria-hidden="true">${s.type === 'instructions' ? j + 1 + '.' : '-'}</span><label class="vh" for="l${i}-${j}">${one} ${j + 1}</label><textarea id="l${i}-${j}" rows="1" data-line="${i}.${j}" data-bind="sections.${i}.lines.${j}.t" placeholder="${s.type === 'ingredients' ? 'e.g. 1½ cups flour' : 'What happens next?'}">${h(l.t)}</textarea>
          ${btn('*', 'star', { i, j }, `mini-btn" aria-label="Note on ${one.toLowerCase()} ${j + 1}`)}${btn('↑', 'up', { i, j }, `mini-btn" ${j ? '' : 'disabled'} aria-label="Move ${one.toLowerCase()} ${j + 1} up`)}${btn('×', 'rmLine', { i, j }, `mini-btn" aria-label="Remove ${one.toLowerCase()} ${j + 1}`)}</div>
          ${l.n || ui.noteAt === `${i}.${j}` ? `<div class="line-note">*<label class="vh" for="n${i}-${j}">Note</label><input id="n${i}-${j}" data-bind="sections.${i}.lines.${j}.n" value="${h(l.n)}" placeholder="Add a note"></div>` : ''}</li>`).join('')}</ul>${btn(`+ ${one}`, 'addLine', { i }, 'addrow')}`}</section>`;
    }).join('');
    const have = new Set(r.sections.map(s => s.type));
    const types = Object.keys(TYPES);
    return `${crumbs([...(pl ? [[pl.b.name, `#/book/${pl.b.id}`], [pl.c.name, `#/book/${pl.b.id}`]] : []), [isNew ? 'New recipe' : r.title]])}
    <div class="band sky"><div class="wrap"><div class="bar mid"><h1 class="vh">${isNew ? 'New recipe' : 'Edit ' + h(r.title)}</h1><label class="vh" for="r-title">Recipe title</label><input id="r-title" class="title-input" data-bind="title" value="${h(r.title)}" placeholder="“Recipe Title”"><div class="acts">${btn('Cancel', 'cancelEdit', { key: d.key }, 'link')}${btn('Save recipe', 'saveRecipe', { key: d.key }, 'btn red')}</div></div>
      <div class="tagline"><span>Tags:</span>${r.tags.map(t => btn(`${h(t)} <span aria-hidden="true">×</span>`, 'untag', { t }, `tag" aria-label="Remove tag ${h(t)}`)).join('')}${btn('+ Add Tags', 'tags', {}, 'addtag')}</div></div></div>
    <div class="wrap recipe-grid editing"><aside class="left" id="draft-side">${draftSide(d)}</aside>
      <div class="editor"><div class="meta"><label>Servings <input type="number" id="r-serv" min="1" max="200" data-bind="servings" value="${r.servings}"></label><label>Minutes <input type="number" id="r-mins" min="1" max="2880" data-bind="mins" value="${r.mins}"></label></div>
        ${secs}${types.filter(t => !have.has(t)).map(t => btn(`+ Add ${TYPES[t]}`, 'addSection', { t }, 'bigadd')).join('')}
        ${have.size ? `<div class="more">${types.filter(t => have.has(t)).map(t => btn(`+ Add ${TYPES[t]}`, 'addSection', { t }, 'addrow')).join('')}</div>` : ''}</div>
      <aside class="right">${btn(`${Art.dish(r.art)}<span>Change picture</span>`, 'picture', {}, 'picbtn')}<section class="notes" id="draft-notes">${draftNotes(d)}</section></aside></div>`;
  };

  /* search */
  const results = () => {
    const { q, tags, book: bid } = ui.search, terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    return shelved().filter(({ r, b, c }) => {
      if (bid && b.id !== bid) return false;
      if (!Object.values(TAGS).every(group => { const on = tags.filter(t => group.includes(t)); return !on.length || (group === TAGS.Dietary ? on.every(t => r.tags.includes(t)) : on.some(t => r.tags.includes(t))); })) return false;
      const hay = [r.title, b.name, c.name, ...r.tags, ...r.sections.flatMap(s => s.lines ? s.lines.map(l => l.t) : [s.text])].join(' ').toLowerCase();
      return terms.every(t => hay.includes(t));
    });
  };
  const resultHtml = () => { const rs = results(); return `<p role="status" class="found">${plural(rs.length, 'recipe')}</p>${rs.length ? `<div class="cards">${rs.map(x => card(x.r)).join('')}</div>` : `<div class="empty">${Art.dish('blank')}<p>Nothing matches yet. Try fewer tags or another ingredient.</p>${btn('Clear search', 'clearSearch')}</div>`}`; };
  V.search = () => `<div class="band sky"><div class="wrap"><h1>Search</h1><form class="find" data-form="noop"><label class="vh" for="q">Search recipes and ingredients</label><input id="q" type="search" value="${h(ui.search.q)}" placeholder="Recipe, ingredient or chapter"><label class="vh" for="q-book">Cookbook</label><select id="q-book"><option value="">All cookbooks</option>${booksSorted().map(b => `<option value="${h(b.id)}" ${b.id === ui.search.book ? 'selected' : ''}>${h(b.name)}</option>`).join('')}</select></form></div></div>
    <div class="wrap search-grid"><aside id="filters">${Object.entries(TAGS).map(([g, ts]) => `<fieldset><legend>${g}</legend>${ts.map(t => `<label class="check"><input type="checkbox" data-tag="${h(t)}" ${ui.search.tags.includes(t) ? 'checked' : ''}>${h(t)}</label>`).join('')}</fieldset>`).join('')}</aside><section id="results" aria-label="Results">${resultHtml()}</section></div>`;

  /* grocery */
  const groceryRows = (rows, tick) => {
    const aisles = [...new Set(rows.map(r => r.aisle))].sort((a, b) => (a === 'Other') - (b === 'Other') || a.localeCompare(b));
    return aisles.map(a => `<section class="aisle"><h3>${h(a)}</h3><ul>${rows.filter(r => r.aisle === a).map(r => { const inner = `<span class="what"><strong>${h(r.name)}</strong><small>${h(r.from.join(', '))}</small></span><span class="need"><small>Need</small>${h(r.need || 'as needed')}</span><span class="buy"><small>Buy</small>${h(r.buy || r.need || 'as needed')}${r.spare > .6 ? '<em>most is left over</em>' : ''}</span>`;
      return `<li>${tick ? `<label><input type="checkbox" data-done="${h(r.name)}" ${state.grocery.done.includes(r.name) ? 'checked' : ''}>${inner}</label>` : `<div>${inner}</div>`}</li>`; }).join('')}</ul></section>`).join('');
  };
  const groceryList = () => Core.groceries(state.grocery.sources.map(s => ({ recipe: state.recipes[s.id], servings: s.servings })).filter(s => s.recipe), metric());
  V.grocery = () => {
    const rows = groceryList(), total = rows.length + state.grocery.extra.length, done = [...rows.map(r => r.name), ...state.grocery.extra].filter(n => state.grocery.done.includes(n)).length;
    return `<div class="band sky"><div class="wrap bar"><h1>Grocery List</h1><div class="acts">${btn('Print', 'printGrocery', {}, 'link')}${btn('Clear list', 'clearGrocery', {}, 'link')}</div></div></div>
    <div class="wrap grocery-grid"><section class="paper" id="grocery">${total ? `<p class="found">${done} of ${total} in the cart</p>${groceryRows(rows, true)}` : `<div class="empty">${Art.dish('blank')}<p>Your list is empty. Add a recipe to fill it.</p></div>`}
        ${state.grocery.extra.length ? `<section class="aisle"><h3>Also</h3><ul>${state.grocery.extra.map((x, i) => `<li class="extra"><label><input type="checkbox" data-done="${h(x)}" ${state.grocery.done.includes(x) ? 'checked' : ''}><span class="what"><strong>${h(x)}</strong></span></label>${btn('×', 'rmExtra', { i }, `mini-btn" aria-label="Remove ${h(x)}`)}</li>`).join('')}</ul></section>` : ''}
        <form data-form="extra" class="find"><label class="vh" for="extra">Add an item</label><input id="extra" name="x" placeholder="Add something else" required maxlength="80"><button class="btn">Add</button></form></section>
      <aside><h2>Cooking from</h2><ul class="sources">${state.grocery.sources.map((s, i) => state.recipes[s.id] && `<li>${Art.dish(state.recipes[s.id].art)}<div><a href="#/recipe/${h(s.id)}">${h(state.recipes[s.id].title)}</a><span class="small">Servings</span>${stepper(`Servings of ${state.recipes[s.id].title}`, s.servings, 'srcScale', { i })}</div>${btn('×', 'rmSource', { i }, `mini-btn" aria-label="Remove ${h(state.recipes[s.id].title)}`)}</li>`).filter(Boolean).join('')}</ul>${btn('+ Add a recipe', 'pickGrocery', {}, 'addrow')}</aside></div>`;
  };

  /* menus */
  const COURSES = [['Breakfast', 'Breakfast'], ['Appetizer', 'To start'], ['Soup', 'Soup'], ['Main', 'Main course'], ['Side', 'On the side'], ['Dessert', 'Dessert']];
  const courses = m => {
    const rs = m.recipes.map(i => state.recipes[i]).filter(Boolean);
    const of = r => COURSES.find(([t]) => r.tags.includes(t))?.[1] || 'Also';
    return [...COURSES.map(c => c[1]), 'Also'].map(name => [name, rs.filter(r => of(r) === name)]).filter(c => c[1].length);
  };
  const menuCard = m => `<div class="menu-card"><div><h2>${h(m.name)}</h2>${courses(m).map(([n, rs]) => `<h3>${n}</h3>${rs.map(r => `<p>${h(r.title)}</p>`).join('')}`).join('') || '<p>Add recipes to fill the menu.</p>'}</div></div>`;
  const menuRows = m => Core.groceries(m.recipes.map(i => state.recipes[i]).filter(Boolean).map(recipe => ({ recipe, servings: m.guests })), metric());
  V.menus = () => `<div class="band sky"><div class="wrap bar"><h1>Menus</h1></div></div><div class="gingham"><div class="wrap menus">${state.menus.map(m => `<a href="#/menu/${h(m.id)}" aria-label="Open ${h(m.name)}">${menuCard(m)}</a>`).join('')}${btn('+ Add Menu', 'addMenu', {}, 'cover add')}</div></div>`;
  V.menu = id => {
    const m = state.menus.find(x => x.id === id);
    if (!m) return missing('menu');
    const rows = menuRows(m);
    return `${crumbs([['Menus', '#/menus'], [m.name]])}<div class="band sky"><div class="wrap bar"><h1>${h(m.name)}</h1><div class="acts">${btn('Settings', 'menuSettings', { id }, 'link')}</div></div></div>
    <div class="wrap menu-grid"><section id="menu-plan"><div class="meta"><div><span>Guests</span>${stepper('Guests', m.guests, 'guests', { id })}</div></div>
        ${courses(m).map(([n, rs]) => `<h2>${n}</h2><ul class="sources">${rs.map(r => `<li>${Art.dish(r.art)}<div><a href="#/recipe/${h(r.id)}">${h(r.title)}</a><span class="small">${time(r.mins)}, ${r.servings === m.guests ? `serves ${r.servings}` : `scaled from ${r.servings} to ${m.guests}`}</span></div>${btn('×', 'menuDrop', { id, r: r.id }, `mini-btn" aria-label="Remove ${h(r.title)}`)}</li>`).join('')}</ul>`).join('')}${btn('+ Add recipes', 'pickMenu', { id }, 'addrow')}</section>
      <section class="gingham pad">${menuCard(m)}${btn('Print menu', 'printMenu', { id }, 'btn red')}</section></div>
    <section class="wrap sect"><div class="head"><h2>Group shopping list</h2><div class="acts">${btn('Print list', 'printShop', { id })}${btn('Add to grocery list', 'menuGrocery', { id }, 'btn red')}</div></div>${rows.length ? `<div class="paper aisles">${groceryRows(rows)}</div>` : '<p>Add recipes and the shopping list writes itself.</p>'}</section>`;
  };

  /* guides */
  V.guides = () => `<div class="band sky"><div class="wrap"><h1>Kitchen Guides</h1></div></div>${['Dietary restrictions', 'Ingredients', 'Techniques'].map(k => `<section class="wrap sect"><h2>${k}</h2><div class="guide-cards">${GUIDES.filter(g => g.kind === k).map(g => `<a href="#/guide/${g.id}">${Art.dish(g.art)}<span><strong>${g.name}</strong>${g.intro}</span></a>`).join('')}</div></section>`).join('')}`;
  V.guide = id => {
    const g = GUIDES.find(x => x.id === id);
    if (!g) return missing('guide');
    const rs = g.recipe ? [state.recipes[g.recipe]].filter(Boolean) : g.tag ? shelved().map(x => x.r).filter(r => r.tags.includes(g.tag) && !Core.conflicts(r).some(c => c.tag === g.tag)) : [];
    return `${crumbs([['Guides', '#/guides'], [g.name]])}<div class="band sky"><div class="wrap guide-head"><div><h1>${g.name}</h1><p>${g.intro}</p></div>${Art.dish(g.art)}</div></div>
    <div class="wrap sect guide-body">${g.steps ? `<section><h2>How to do it</h2><ol class="steps">${g.steps.map(s => `<li>${s}</li>`).join('')}</ol></section>` : g.parts.map(([t, l]) => `<section><h2>${t}</h2><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></section>`).join('')}</div>
    ${g.swaps?.length ? `<section class="find-band"><div class="wrap sect"><h2>Substitutions</h2><dl class="swaps">${g.swaps.map(s => `<div><dt>${s}</dt>${SWAPS[s].filter(x => !g.tag || !DIET_RULES[g.tag] || id === 'allergies' || [...DIET_RULES[g.tag]].some(f => x[2].includes(f))).map(x => `<dd>${x[0]} <span>${x[1]}</span></dd>`).join('')}</div>`).join('')}</dl></div></section>` : ''}
    ${rs.length ? `<section class="wrap sect"><h2>${g.recipe ? 'Practise with' : id === 'allergies' ? 'Recipes without nuts' : 'Recipes that fit'}</h2><div class="cards">${rs.slice(0, 4).map(card).join('')}</div></section>` : ''}
    <p class="wrap small guide-foot">General kitchen guidance, not medical advice.</p>`;
  };

  /* ---------- rendering ---------- */
  const header = seg => {
    const on = { home: '', me: 'me book recipe new', search: 'search', menus: 'menus menu', grocery: 'grocery', guides: 'guides guide' };
    const n = state.grocery.sources.length ? groceryList().filter(r => !state.grocery.done.includes(r.name)).length : 0;
    const a = (k, u, t) => `<a href="${u}" ${(k === 'home' ? !seg[0] : on[k].split(' ').includes(seg[0])) ? 'aria-current="true"' : ''}>${t}</a>`;
    $('#header').innerHTML = `<div class="wrap"><a class="brand" href="#/">Cookbook.com</a><nav aria-label="Main">${a('home', '#/', 'Home')}${a('search', '#/search', 'Search')}${a('me', '#/me', 'Personal Page')}${a('menus', '#/menus', 'Menus')}${a('grocery', '#/grocery', `Grocery List${n ? ` <span class="count" aria-label="${n} to buy">${n}</span>` : ''}`)}${a('guides', '#/guides', 'Guides')}</nav></div>`;
  };
  const focusKey = el => el && $('#main').contains(el) ? (el.id ? `#${CSS.escape(el.id)}` : ['act', 'id', 'i', 'j', 'd', 'v', 't', 'check', 'done', 'tag'].filter(k => el.dataset[k] !== undefined).map(k => `[data-${k}="${CSS.escape(el.dataset[k])}"]`).join('')) : '';
  function render(fresh) {
    const { seg } = route(), key = fresh ? '' : focusKey(document.activeElement);
    const main = $('#main'), [a, b, c] = seg;
    main.innerHTML = !a ? V.home() : a === 'new' || (a === 'recipe' && c === 'edit') ? V.edit(seg) : Object.hasOwn(V, a) && a !== 'edit' ? V[a](b) : missing('page');
    header(seg);
    grow();
    const t = $('h1', main)?.textContent;
    document.title = a && t ? `${t} | Cookbook.com` : 'Cookbook.com';
    if (fresh) { scrollTo(0, 0); main.focus({ preventScroll: true }); } else if (key) $(key, main)?.focus({ preventScroll: true });
    if (ui.tour >= 0) spotlight();
  }
  const grow = () => $$('#main textarea').forEach(t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; });
  const commit = () => { save(); render(); };
  function applySettings() {
    const s = state.settings, d = document.documentElement;
    d.style.fontSize = s.size + '%';
    d.dataset.font = s.font; d.dataset.spacing = s.spacing ? 'wide' : ''; d.dataset.contrast = s.contrast ? 'high' : '';
  }

  let toastTimer;
  function toast(msg, undo) {
    const t = $('#toast');
    t.innerHTML = `<span>${h(msg)}</span>${undo ? '<button type="button">Undo</button>' : ''}`;
    t.classList.add('on');
    if (undo) $('button', t).onclick = () => { state = JSON.parse(undo); save(); t.classList.remove('on'); render(true); };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('on'), undo ? 8000 : 3500);
  }
  const undoable = (msg, fn) => { const before = JSON.stringify(state); fn(); save(); toast(msg, before); };

  /* ---------- dialogs ---------- */
  const dlg = $('#dlg');
  function dialog(title, body, cls = '') {
    dlg.className = cls;
    dlg.innerHTML = `<div class="dlg-head"><h2 id="dlg-title">${h(title)}</h2>${btn('×', 'close', {}, 'mini-btn" aria-label="Close')}</div><div class="dlg-body">${body}</div>`;
    if (!dlg.open) dlg.showModal();
  }
  dlg.addEventListener('close', () => { ui.cook = null; stopTimer(); hush(); });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  const askName = (title, label, form, data = {}, value = '') => dialog(title, `<form data-form="${form}" ${Object.entries(data).map(([k, v]) => `data-${k}="${h(v)}"`).join(' ')}><label for="ask">${label}</label><input id="ask" name="name" value="${h(value)}" required maxlength="60" autofocus><button class="btn red">Save</button></form>`);
  const COLORS = [['#1f4e8c', 'Blue'], ['#c5302a', 'Red'], ['#2f7a3b', 'Green'], ['#8a4a78', 'Plum'], ['#b3560b', 'Orange']];
  const bookFields = b => `<label for="ask">Name</label><input id="ask" name="name" value="${h(b.name)}" required maxlength="60"><fieldset class="swatches"><legend>Cover colour</legend>${COLORS.map(([c, n]) => `<label style="--c:${c}"><input type="radio" name="color" value="${c}" ${c === b.color ? 'checked' : ''}><span>${n}</span></label>`).join('')}</fieldset>`;
  const settingsDialog = () => {
    const s = state.settings, radio = (k, v, t, cls = '') => `<label class="check ${cls}"><input type="radio" name="${k}" data-set="${k}" value="${v}" ${String(s[k]) === String(v) ? 'checked' : ''}>${t}</label>`;
    dialog('Settings', `<fieldset><legend>Font</legend>${radio('font', 'cookbook', 'Cookbook')}${radio('font', 'legible', 'High legibility', 'f-leg')}${radio('font', 'dyslexic', 'Dyslexia-friendly', 'f-dys')}</fieldset>
      <fieldset><legend>Text size</legend>${[[100, 'Standard'], [115, 'Large'], [135, 'Larger'], [160, 'Largest']].map(([v, t]) => radio('size', v, t)).join('')}</fieldset>
      <fieldset><legend>Display</legend><label class="check"><input type="checkbox" data-set="spacing" ${s.spacing ? 'checked' : ''}>Extra line and letter spacing</label><label class="check"><input type="checkbox" data-set="contrast" ${s.contrast ? 'checked' : ''}>High contrast</label></fieldset>
      <fieldset><legend>Read-aloud speed</legend>${[[.8, 'Slow'], [1, 'Normal'], [1.25, 'Fast']].map(([v, t]) => radio('rate', v, t)).join('')}</fieldset>
      <fieldset><legend>Measurements</legend>${radio('units', 'us', 'US cups and ounces')}${radio('units', 'metric', 'Metric')}</fieldset>`);
  };
  const historyDialog = (id, at = 0) => {
    const r = state.recipes[id], v = r.history[at], prev = r.history[at + 1], d = prev && Core.diff(prev.snap, v.snap);
    dialog('Edit history', `<div class="hist"><ol>${r.history.map((x, i) => `<li>${btn(`<strong>${h(x.what)}</strong><span>${date(x.at)}${i ? '' : ', current'}</span>`, 'history', { id, at: i }, `" aria-pressed="${i === at}`)}</li>`).join('')}</ol>
      <div><h3>${h(v.what)}</h3>${d ? (d.gone.length + d.added.length ? `<ul class="diff">${d.gone.map(l => `<li class="gone"><span class="vh">Removed: </span>${h(l)}</li>`).join('')}${d.added.map(l => `<li class="added"><span class="vh">Added: </span>${h(l)}</li>`).join('')}</ul>` : '<p>No changes to the text. Lines may have been reordered.</p>') : `<p>First version, with ${plural(Core.ingredients(v.snap).length, 'ingredient')}.</p>`}${at ? btn('Restore this version', 'restore', { id, at }, 'btn red') : ''}</div></div>`, 'wide');
  };
  const pickList = (title, form, data, chosen) => dialog(title, `<form data-form="${form}" ${Object.entries(data).map(([k, v]) => `data-${k}="${h(v)}"`).join(' ')}><div class="picks">${shelved().map(({ r }) => `<label class="check"><input type="checkbox" name="r" value="${h(r.id)}" ${chosen.includes(r.id) ? 'checked' : ''}>${Art.dish(r.art)}${h(r.title)}</label>`).join('')}</div><button class="btn red">Done</button></form>`, 'wide');

  /* ---------- cook mode ---------- */
  let timer = null;
  const stopTimer = () => { clearInterval(timer?.h); timer = null; };
  const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const steps = r => r.sections.filter(s => s.type === 'instructions').flatMap(s => s.lines).filter(l => l.t.trim());
  function cookDialog() {
    const { id, i } = ui.cook, r = state.recipes[id], all = steps(r), s = all[i], m = s.t.match(/(\d+) minute/);
    dialog(r.title, `<p class="small">Step ${i + 1} of ${all.length}</p><progress max="${all.length}" value="${i + 1}" aria-label="Progress"></progress><p class="step-text" aria-live="polite">${h(s.t)}</p>${s.n ? `<p class="hand">*${h(s.n)}</p>` : ''}
      <p id="timer" class="timer">${timer ? clock(timer.left) : ''}</p><div class="cook-acts">${btn('Back', 'cookStep', { d: -1 }, `btn" ${i ? '' : 'disabled'} data-x="`)}${m ? btn(`Start ${m[1]} min timer`, 'timer', { m: m[1] }) : ''}${btn('Read this step', 'speakStep')}${i < all.length - 1 ? btn('Next step', 'cookStep', { d: 1 }, 'btn red') : btn('Finish', 'close', {}, 'btn red')}</div>`, 'cook');
  }

  /* ---------- read aloud ---------- */
  const canSpeak = 'speechSynthesis' in window;
  const hush = () => { if (canSpeak) speechSynthesis.cancel(); $$('[data-act=speak]').forEach(b => { b.textContent = 'Read aloud'; }); };
  const FRAC = { '¼': 'a quarter', '½': 'a half', '¾': 'three quarters', '⅓': 'a third', '⅔': 'two thirds', '⅛': 'an eighth' };
  const spoken = s => s.replace(/(\d+)([¼½¾⅓⅔⅛])/g, (_, a, b) => `${a} and ${FRAC[b]}`).replace(/[¼½¾⅓⅔⅛]/g, c => FRAC[c]).replace(/\btbsp\b|\bTb\b/g, 'tablespoons').replace(/\btsp\b/g, 'teaspoons').replace(/\blb\b/g, 'pounds').replace(/\boz\b/g, 'ounces').replace(/°F/g, ' degrees Fahrenheit');
  function speak(list, done) {
    if (!canSpeak) return toast('This browser has no reading voice.');
    speechSynthesis.cancel();
    list.forEach((t, i) => { const u = new SpeechSynthesisUtterance(spoken(t)); u.rate = +state.settings.rate; if (i === list.length - 1) u.onend = () => done?.(); speechSynthesis.speak(u); });
  }

  /* ---------- text and print output ---------- */
  const scaledLines = (r, f) => r.sections.map(s => ({ ...s, out: s.type === 'notes' ? [s.text] : s.lines.filter(l => l.t.trim()).map(l => { const p = Core.parse(l.t); return (s.type === 'ingredients' && p.q !== null ? `${Core.amount(p, f, metric())} ${p.rest}` : l.t) + (l.n ? ` (${l.n})` : ''); }) }));
  function recipeText(r, serves) {
    const n = Core.nutrition(r);
    return [r.title.toUpperCase(), `Serves ${serves}. ${time(r.mins)}.`, `Tags: ${r.tags.join(', ')}`, '', ...scaledLines(r, serves / r.servings).flatMap(s => [s.title, ...s.out.map((l, i) => s.type === 'instructions' ? `${i + 1}. ${l}` : s.type === 'ingredients' ? `- ${l}` : l), '']), `Per serving (approximate): ${Math.round(n.kcal)} calories, ${Math.round(n.protein)} g protein, ${Math.round(n.fat)} g fat, ${Math.round(n.carbs)} g carbs`].join('\n');
  }
  function print(html) { $('#print').innerHTML = html; window.print(); }

  /* ---------- actions ---------- */
  const curDraft = () => { const { seg } = route(); return getDraft(seg[0] === 'new' ? 'new' : seg[1]); };
  const lineFocus = (i, j) => { const t = $(`#l${i}-${j}`); t?.focus(); };
  const clampQ = (v, d) => Math.min(200, Math.max(1, v + d));
  const addSource = (id, servings) => { const s = state.grocery.sources.find(x => x.id === id); if (s) s.servings = clampQ(s.servings, servings); else state.grocery.sources.push({ id, servings }); };
  const A = {
    skip: () => { $('#main').focus(); },
    close: () => dlg.close(),
    settings: settingsDialog,
    reset: () => { const before = JSON.stringify(state); state = seedState(); ui.drafts = {}; ui.scale = {}; ui.open = {}; ui.checked.clear(); ui.search = { q: '', tags: [], book: '' }; save(); applySettings(); go('#/'); render(true); toast('Demo reset to the sample recipes.', before); },
    pin: d => { const b = book(d.id); b.pinned = !b.pinned; commit(); toast(b.pinned ? `${b.name} pinned` : `${b.name} unpinned`); },
    addBook: () => dialog('Add a cookbook', `<form data-form="addBook">${bookFields({ name: '', color: '#8a4a78' })}<button class="btn red">Add cookbook</button></form>`),
    bookSettings: d => { const b = book(d.id); dialog('Cookbook settings', `<form data-form="editBook" data-id="${h(b.id)}">${bookFields(b)}<fieldset><legend>Chapters</legend>${b.chapters.map(c => `<div class="chap-row"><label class="vh" for="c-${h(c.id)}">Chapter name</label><input id="c-${h(c.id)}" name="ch-${h(c.id)}" value="${h(c.name)}" required maxlength="60"></div>`).join('')}</fieldset><button class="btn red">Save</button></form>${btn('Delete this cookbook', 'rmBook', { id: b.id }, 'link danger')}`); },
    rmBook: d => { dlg.close(); const b = book(d.id); undoable(`${b.name} deleted`, () => { state.books = state.books.filter(x => x !== b); b.chapters.forEach(c => c.recipes.forEach(dropRecipe)); }); go('#/me'); },
    chapter: d => { const k = d.book + d.id; ui.open[k] = $(`[data-act=chapter][data-id="${CSS.escape(d.id)}"]`).getAttribute('aria-expanded') !== 'true'; render(); },
    addChapter: d => askName('Add a chapter', 'Chapter name', 'addChapter', { id: d.id }),

    scale: d => { const r = state.recipes[d.id]; ui.scale[d.id] = d.reset ? r.servings : clampQ(ui.scale[d.id] || r.servings, +d.d); render(); },
    units: d => { state.settings.units = d.v; commit(); },
    toGrocery: d => { addSource(d.id, +d.s); commit(); toast('Added to your grocery list'); },
    toMenu: d => dialog('Add to a menu', `<form data-form="toMenu" data-id="${h(d.id)}">${state.menus.map(m => `<label class="check"><input type="checkbox" name="m" value="${h(m.id)}" ${m.recipes.includes(d.id) ? 'checked' : ''}>${h(m.name)}</label>`).join('') || '<p>No menus yet. Create one on the Menus page.</p>'}<button class="btn red">Save</button></form>`),
    history: d => historyDialog(d.id, +(d.at || 0)),
    restore: d => { const r = state.recipes[d.id], v = r.history[+d.at]; dlg.close(); delete ui.drafts[d.id]; delete ui.scale[d.id]; undoable(`Restored the version from ${date(v.at)}`, () => { state.recipes[d.id] = { ...clone(v.snap), history: [{ at: Date.now(), what: `Restored “${v.what}”`, snap: clone(v.snap) }, ...r.history] }; }); render(); },
    recipeSettings: d => { const pl = placeOf(d.id); dialog('Recipe settings', `<form data-form="moveRecipe" data-id="${h(d.id)}"><label for="mv">Keep this recipe in</label><select id="mv" name="to">${state.books.map(b => `<optgroup label="${h(b.name)}">${b.chapters.map(c => `<option value="${h(b.id)}|${h(c.id)}" ${pl?.c === c ? 'selected' : ''}>${h(c.name)}</option>`).join('')}</optgroup>`).join('')}</select><button class="btn red">Save</button></form><div class="row">${btn('Duplicate', 'dupe', { id: d.id })}${btn('Edit history', 'history', { id: d.id })}</div>${btn('Delete this recipe', 'rmRecipe', { id: d.id }, 'link danger')}`); },
    dupe: d => { dlg.close(); const r = clone(state.recipes[d.id]), pl = placeOf(d.id); r.id = newId(); r.title += ' (copy)'; const { history, ...s } = r; r.history = [{ at: Date.now(), what: 'Copied the recipe', snap: clone(s) }]; state.recipes[r.id] = r; pl.c.recipes.push(r.id); save(); go(`#/recipe/${r.id}`); toast('Copy made'); },
    rmRecipe: d => { dlg.close(); const pl = placeOf(d.id); undoable(`${state.recipes[d.id].title} deleted`, () => dropRecipe(d.id)); go(pl ? `#/book/${pl.b.id}` : '#/me'); },
    download: d => { const r = state.recipes[d.id], a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([recipeText(r, ui.scale[d.id] || r.servings)], { type: 'text/plain;charset=utf-8' })); a.download = (r.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'recipe') + '.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); toast('Recipe downloaded'); },
    printRecipe: d => { const r = state.recipes[d.id], s = ui.scale[d.id] || r.servings, n = Core.nutrition(r); print(`<h1>${h(r.title)}</h1><p>Serves ${s}. ${time(r.mins)}. ${h(r.tags.join(', '))}</p>${scaledLines(r, s / r.servings).map(x => `<h2>${h(x.title)}</h2>${x.type === 'notes' ? `<p>${h(x.text)}</p>` : `<${x.type === 'instructions' ? 'ol' : 'ul'}>${x.out.map(l => `<li>${h(l)}</li>`).join('')}</${x.type === 'instructions' ? 'ol' : 'ul'}>`}`).join('')}<p>Per serving, approximate: ${Math.round(n.kcal)} calories, ${Math.round(n.protein)} g protein, ${Math.round(n.fat)} g fat, ${Math.round(n.carbs)} g carbs</p>`); },
    speak: (d, el) => { if (el.textContent !== 'Read aloud') return hush(); const r = state.recipes[d.id]; speak([r.title, ...scaledLines(r, (ui.scale[d.id] || r.servings) / r.servings).flatMap(s => [s.title, ...s.out])], hush); if (canSpeak) el.textContent = 'Stop reading'; },
    cook: d => { if (!steps(state.recipes[d.id]).length) return toast('Add instructions first.'); ui.cook = { id: d.id, i: 0 }; cookDialog(); },
    cookStep: d => { ui.cook.i += +d.d; if (canSpeak) speechSynthesis.cancel(); cookDialog(); $('.cook-acts .red').focus(); },
    speakStep: () => { const s = steps(state.recipes[ui.cook.id])[ui.cook.i]; speak([s.t, s.n].filter(Boolean)); },
    timer: d => { stopTimer(); const end = Date.now() + d.m * 6e4; timer = { left: d.m * 60 }; const tick = () => { timer.left = Math.max(0, Math.round((end - Date.now()) / 1000)); const el = $('#timer'); if (timer.left) { if (el) el.textContent = clock(timer.left); } else { stopTimer(); if (el) el.textContent = 'Time’s up'; if (canSpeak) speak(['Time is up']); } }; timer.h = setInterval(tick, 500); tick(); },

    tags: () => { const d = curDraft(); dialog('Tags', `<form data-form="tags">${Object.entries(TAGS).map(([g, ts]) => `<fieldset><legend>${g}</legend>${ts.map(t => `<label class="check"><input type="checkbox" name="t" value="${h(t)}" ${d.r.tags.includes(t) ? 'checked' : ''}>${h(t)}</label>`).join('')}</fieldset>`).join('')}<button class="btn red">Done</button></form>`); },
    untag: d => { const r = curDraft().r; r.tags = r.tags.filter(t => t !== d.t); render(); },
    picture: () => dialog('Choose a picture', `<div class="pics">${Art.kinds.map(k => btn(Art.dish(k), 'setPic', { k }, `" aria-label="${k === 'blank' ? 'empty plate' : k}`)).join('')}</div>`, 'wide'),
    setPic: d => { curDraft().r.art = d.k; dlg.close(); render(); },
    addSection: d => { const r = curDraft().r, n = r.sections.filter(s => s.type === d.t).length; r.sections.push(d.t === 'notes' ? { type: 'notes', title: 'Notes', text: '' } : { type: d.t, title: TYPES[d.t] + (n ? ` ${n + 1}` : ''), lines: [{ t: '', n: '' }] }); render(); const i = r.sections.length - 1; (d.t === 'notes' ? $(`#sn${i}`) : $(`#l${i}-0`)).focus(); },
    rmSection: d => { curDraft().r.sections.splice(d.i, 1); ui.noteAt = null; render(); },
    fold: d => { const s = curDraft().r.sections[d.i]; s.shut = !s.shut; render(); },
    addLine: d => { const l = curDraft().r.sections[d.i].lines; l.push({ t: '', n: '' }); render(); lineFocus(d.i, l.length - 1); },
    rmLine: d => { curDraft().r.sections[d.i].lines.splice(d.j, 1); ui.noteAt = null; render(); lineFocus(d.i, Math.max(0, d.j - 1)); },
    up: d => { const l = curDraft().r.sections[d.i].lines; [l[d.j - 1], l[d.j]] = [l[d.j], l[d.j - 1]]; ui.noteAt = null; render(); lineFocus(d.i, d.j - 1); },
    star: d => { ui.noteAt = `${d.i}.${d.j}`; render(); $(`#n${d.i}-${d.j}`)?.focus(); },
    cancelEdit: d => { const back = ui.drafts[d.key].back; delete ui.drafts[d.key]; go(back); },
    saveRecipe: d => {
      const dr = ui.drafts[d.key], r = dr.r;
      if (!r.title.trim()) { $('#r-title').focus(); return toast('Give the recipe a title first.'); }
      r.title = r.title.trim();
      r.sections.forEach(s => { delete s.shut; s.title = s.title.trim() || TYPES[s.type]; if (s.lines) s.lines = s.lines.filter(l => l.t.trim()); });
      r.sections = r.sections.filter(s => s.lines ? s.lines.length : s.text.trim());
      const isNew = d.key === 'new', old = state.recipes[d.key];
      if (isNew) r.id = newId();
      const { history, ...snap } = clone(r);
      let what = 'Created the recipe';
      if (old) {
        const x = Core.diff(old, snap), n = x.gone.length + x.added.length;
        if (!n && JSON.stringify({ ...old, history: 0 }) === JSON.stringify({ ...snap, history: 0 })) what = '';
        else what = x.added.length === 1 && x.added[0].length < 40 ? (x.gone.length ? `Changed to “${x.added[0]}”` : `Added “${x.added[0]}”`) : !x.added.length && x.gone.length === 1 && x.gone[0].length < 40 ? `Removed “${x.gone[0]}”` : n ? `${x.added.length} added or changed, ${x.gone.length} removed` : 'Changed picture or order';
      }
      r.history = what ? [{ at: Date.now(), what, snap }, ...(old?.history || [])] : old.history;
      state.recipes[r.id] = r;
      if (isNew) book(dr.b).chapters.find(c => c.id === dr.c).recipes.push(r.id);
      delete ui.drafts[d.key]; delete ui.scale[r.id]; ui.noteAt = null;
      save(); go(`#/recipe/${r.id}`); toast(what ? 'Recipe saved' : 'No changes to save');
    },

    clearSearch: () => { ui.search = { q: '', tags: [], book: '' }; go('#/search'); render(); },
    rmExtra: d => { state.grocery.extra.splice(d.i, 1); commit(); },
    srcScale: d => { const s = state.grocery.sources[d.i]; s.servings = clampQ(s.servings, +d.d); commit(); },
    rmSource: d => { undoable('Recipe removed from the list', () => state.grocery.sources.splice(d.i, 1)); render(); },
    clearGrocery: () => { undoable('Grocery list cleared', () => { state.grocery = { sources: [], extra: [], done: [] }; }); render(); },
    pickGrocery: () => pickList('Add recipes to your list', 'pickGrocery', {}, state.grocery.sources.map(s => s.id)),
    printGrocery: () => print(`<h1>Grocery List</h1>${groceryRows(groceryList())}${state.grocery.extra.length ? `<h3>Also</h3><ul>${state.grocery.extra.map(x => `<li>${h(x)}</li>`).join('')}</ul>` : ''}`),

    addMenu: () => askName('Add a menu', 'What’s the occasion?', 'addMenu'),
    menuSettings: d => { const m = state.menus.find(x => x.id === d.id); askName('Menu settings', 'Name', 'editMenu', { id: d.id }, m.name); $('.dlg-body').insertAdjacentHTML('beforeend', btn('Delete this menu', 'rmMenu', { id: d.id }, 'link danger')); },
    rmMenu: d => { dlg.close(); undoable('Menu deleted', () => { state.menus = state.menus.filter(m => m.id !== d.id); }); go('#/menus'); },
    guests: d => { const m = state.menus.find(x => x.id === d.id); m.guests = clampQ(m.guests, +d.d); commit(); },
    menuDrop: d => { const m = state.menus.find(x => x.id === d.id); undoable('Removed from the menu', () => { m.recipes = m.recipes.filter(r => r !== d.r); }); render(); },
    pickMenu: d => pickList('Choose recipes', 'pickMenu', { id: d.id }, state.menus.find(m => m.id === d.id).recipes),
    menuGrocery: d => { const m = state.menus.find(x => x.id === d.id); m.recipes.forEach(r => addSource(r, m.guests)); commit(); toast('Menu added to your grocery list'); },
    printMenu: d => print(menuCard(state.menus.find(m => m.id === d.id))),
    printShop: d => { const m = state.menus.find(x => x.id === d.id); print(`<h1>${h(m.name)}</h1><p>Shopping for ${plural(m.guests, 'guest')}</p>${groceryRows(menuRows(m))}`); },

    tour: () => { if (dlg.open) dlg.close(); tourTo(0); },
    tourStep: d => tourTo(ui.tour + +d.d),
    tourJump: d => tourTo(+d.i),
    tourEnd: () => { ui.tour = -1; $('#tour').hidden = true; $$('.lit').forEach(e => e.classList.remove('lit')); }
  };
  const dropRecipe = id => { state.books.forEach(b => b.chapters.forEach(c => { c.recipes = c.recipes.filter(x => x !== id); })); state.menus.forEach(m => { m.recipes = m.recipes.filter(x => x !== id); }); state.grocery.sources = state.grocery.sources.filter(s => s.id !== id); delete state.recipes[id]; delete ui.drafts[id]; };

  /* ---------- forms ---------- */
  const F = {
    noop: () => {},
    find: (f, d) => { ui.search = { q: d.get('q').trim(), tags: [], book: '' }; go(`#/search?q=${encodeURIComponent(ui.search.q)}`); },
    addBook: (f, d) => { const b = { id: newId(), name: d.get('name').trim(), color: d.get('color'), pinned: false, art: 'blank', chapters: [{ id: newId(), name: 'Mains', recipes: [] }] }; state.books.push(b); save(); go(`#/book/${b.id}`); },
    editBook: (f, d) => { const b = book(f.dataset.id); b.name = d.get('name').trim() || b.name; b.color = d.get('color'); b.chapters.forEach(c => { c.name = d.get('ch-' + c.id).trim() || c.name; }); commit(); },
    addChapter: (f, d) => { const b = book(f.dataset.id), c = { id: newId(), name: d.get('name').trim() || 'New chapter', recipes: [] }; b.chapters.push(c); ui.open[b.id + c.id] = true; commit(); },
    toMenu: (f, d) => { const on = d.getAll('m'), id = f.dataset.id; state.menus.forEach(m => { m.recipes = m.recipes.filter(r => r !== id); if (on.includes(m.id)) m.recipes.push(id); }); commit(); toast('Menus updated'); },
    moveRecipe: (f, d) => { const [b, c] = d.get('to').split('|'), id = f.dataset.id; state.books.forEach(x => x.chapters.forEach(y => { y.recipes = y.recipes.filter(r => r !== id); })); book(b).chapters.find(x => x.id === c).recipes.push(id); commit(); toast('Recipe saved'); },
    tags: (f, d) => { curDraft().r.tags = d.getAll('t'); render(); },
    extra: (f, d) => { const x = d.get('x').trim(); if (x && !state.grocery.extra.includes(x)) state.grocery.extra.push(x); commit(); $('#extra').focus(); },
    pickGrocery: (f, d) => { const on = d.getAll('r'), old = state.grocery.sources; state.grocery.sources = on.map(id => old.find(s => s.id === id) || { id, servings: state.recipes[id].servings }); commit(); },
    pickMenu: (f, d) => { state.menus.find(m => m.id === f.dataset.id).recipes = d.getAll('r'); commit(); },
    addMenu: (f, d) => { const m = { id: newId(), name: d.get('name').trim() || 'New menu', guests: 4, recipes: [] }; state.menus.push(m); save(); go(`#/menu/${m.id}`); },
    editMenu: (f, d) => { const m = state.menus.find(x => x.id === f.dataset.id); m.name = d.get('name').trim() || m.name; commit(); }
  };

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    if (el.tagName === 'A') e.preventDefault();
    A[el.dataset.act]?.({ ...el.dataset }, el);
  });
  document.addEventListener('submit', e => {
    const f = e.target;
    if (!f.dataset.form) return;
    e.preventDefault();
    const d = new FormData(f), inDialog = dlg.contains(f);
    if (inDialog) dlg.close();
    F[f.dataset.form](f, d);
  });
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'q') { ui.search.q = t.value; $('#results').innerHTML = resultHtml(); return; }
    if (!t.dataset.bind) return;
    const d = curDraft(), path = t.dataset.bind.split('.'), last = path.pop();
    path.reduce((o, k) => o[k], d.r)[last] = t.type === 'number' ? Math.max(1, Math.min(+t.max, Math.round(+t.value) || 1)) : t.dataset.line ? t.value.replace(/\n/g, ' ') : t.value;
    if (t.tagName === 'TEXTAREA') { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; }
    $('#draft-side').innerHTML = draftSide(d);
    $('#draft-notes').innerHTML = draftNotes(d);
  });
  document.addEventListener('change', e => {
    const t = e.target, s = t.dataset;
    if (t.id === 'q-book') { ui.search.book = t.value; $('#results').innerHTML = resultHtml(); }
    else if (s.tag) { ui.search.tags = t.checked ? [...ui.search.tags, s.tag] : ui.search.tags.filter(x => x !== s.tag); $('#results').innerHTML = resultHtml(); }
    else if (s.done) { state.grocery.done = state.grocery.done.filter(x => x !== s.done); if (t.checked) state.grocery.done.push(s.done); commit(); }
    else if (s.check) { if (t.checked) ui.checked.add(s.check); else ui.checked.delete(s.check); }
    else if (s.set) { state.settings[s.set] = t.type === 'checkbox' ? t.checked : s.set === 'size' || s.set === 'rate' ? +t.value : t.value; applySettings(); save(); render(); }
    else if (s.line && t.value.includes('*')) {
      /* typing "Mix. *gently" turns the rest into a note */
      const [i, j] = s.line.split('.'), l = curDraft().r.sections[i].lines[j], [a, ...n] = l.t.split('*');
      l.t = a.trim(); l.n = [l.n, n.join('*').trim()].filter(Boolean).join(' ');
      /* wait for the click or tab that caused this to land before redrawing */
      setTimeout(render, 150);
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.dataset?.line && !e.isComposing) {
      e.preventDefault();
      const [i, j] = e.target.dataset.line.split('.').map(Number);
      e.target.dispatchEvent(new Event('change', { bubbles: true }));
      curDraft().r.sections[i].lines.splice(j + 1, 0, { t: '', n: '' });
      ui.noteAt = null; render(); lineFocus(i, j + 1);
    } else if (e.key === 'Escape' && ui.tour >= 0 && !dlg.open) A.tourEnd();
  });
  const onRoute = () => {
    const { seg, q } = route();
    if (seg[0] === 'search' && location.hash.includes('?')) ui.search = { q: q.get('q') || '', tags: (q.get('tags') || '').split(',').filter(Boolean), book: q.get('book') || '' };
    if (dlg.open) dlg.close();
    hush();
    ui.noteAt = null;
    render(true);
  };
  addEventListener('hashchange', onRoute);

  /* ---------- guided tour, one stop per item in the brief ---------- */
  const TOUR = [
    ['#/me', '.shelf', 'Personal page', 'Your cookbooks sit on one page. Pin a favourite or add a new one.'],
    ['#/book/cookbook', '.contents', 'Cookbook and chapters', 'Chapters open and close like a table of contents. Add chapters and recipes in place.'],
    ['#/search?tags=Main', '#filters', 'Search and tags', 'Filter by type, dietary restriction, difficulty and time, or search by ingredient.'],
    ['#/recipe/chicken-parmesan', '#scale', 'Scalable servings', 'Press + and every ingredient updates. You can also switch between US and metric units.'],
    ['#/recipe/chicken-parmesan', '#side-nutrition', 'Nutrition facts', 'Calories and macros are worked out from the ingredients.'],
    ['#/recipe/overnight-oats/edit', '.editor', 'Writing a recipe', 'Add ingredients, instructions and notes. Type an asterisk after a line to attach a note to it.'],
    ['#/recipe/overnight-oats', '[data-act=history]', 'Edit history', 'Every save is kept. Compare versions and restore an old one.'],
    ['#/recipe/overnight-oats', '[data-act=download]', 'Download and print', 'Save a recipe as text, print it, or keep it as a PDF.'],
    ['#/menu/sunday', '.menu-grid', 'Group menus', 'Group recipes for an occasion, set the number of guests and print the menu card.'],
    ['#/grocery', '#grocery', 'Grocery list', 'Ingredients are combined across recipes and matched to common package sizes.'],
    ['#/guides', '.guide-cards', 'Guides', 'Dietary restrictions, allergies, substitutions and techniques.'],
    ['#/recipe/lasagna', '[data-act=speak]', 'Accessibility', 'Recipes can be read aloud. Reading settings, linked in the footer, change font, size, spacing and contrast.']
  ];
  function tourTo(i) {
    if (i < 0) return;
    if (i >= TOUR.length) { A.tourEnd(); go('#/'); return; }
    ui.tour = i;
    if (location.hash === TOUR[i][0]) { render(); } else location.hash = TOUR[i][0];
    const t = $('#tour');
    t.hidden = false;
    t.innerHTML = `<p class="small">Stop ${i + 1} of ${TOUR.length}</p><h2 tabindex="-1">${TOUR[i][2]}</h2><p>${TOUR[i][3]}</p><details><summary>All stops</summary><ol>${TOUR.map((s, j) => `<li>${btn(s[2], 'tourJump', { i: j }, 'link')}</li>`).join('')}</ol></details><div class="row">${btn('End tour', 'tourEnd', {}, 'link')}${i ? btn('Back', 'tourStep', { d: -1 }) : ''}${btn(i === TOUR.length - 1 ? 'Finish' : 'Next', 'tourStep', { d: 1 }, 'btn red')}</div>`;
    setTimeout(() => { spotlight(true); $('#tour h2')?.focus({ preventScroll: true }); }, 60);
  }
  function spotlight(scroll) {
    $$('.lit').forEach(e => e.classList.remove('lit'));
    const el = ui.tour >= 0 && location.hash === TOUR[ui.tour][0] && $(TOUR[ui.tour][1]);
    if (!el) return;
    el.classList.add('lit');
    if (scroll) el.scrollIntoView({ block: el.offsetHeight > innerHeight * .6 ? 'start' : 'center' });
  }

  applySettings();
  onRoute();
  document.fonts?.ready.then(grow);
})();
