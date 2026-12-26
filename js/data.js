/* Sample data for the demo. Nutrition figures are approximate, per 100 g. */

/* name | words that match it | aisle | grams per cup | grams each | kcal,protein,fat,carbs | package | package grams | flags
   flags: g gluten, d dairy, e egg, n nuts, m meat, l liquid */
const CATALOGUE = `
Rolled oats|oats|Pantry|90||379,13,6.5,68|18 oz canister|510|
Milk|milk|Dairy & eggs|240||61,3.2,3.3,4.8|half gallon|1950|dl
Oat milk|oat milk|Dairy & eggs|240||48,1,2,7|64 oz carton|1900|l
Yogurt|yogurt,yoghurt|Dairy & eggs|245||61,3.5,3.3,4.7|32 oz tub|907|d
Blueberries|blueberries,blueberry|Produce|148||57,0.7,0.3,14|1 pint box|340|
All-purpose flour|flour|Baking|125||364,10,1,76|5 lb bag|2268|g
Sugar|sugar|Baking|200||387,0,0,100|4 lb bag|1814|
Brown sugar|brown sugar|Baking|213||380,0,0,98|2 lb bag|907|
Baking powder|baking powder|Baking|220||53,0,0,28|8 oz can|227|
Baking soda|baking soda|Baking|220||0,0,0,0|1 lb box|454|
Salt|salt|Spices|288||0,0,0,0|26 oz canister|737|
Black pepper|black pepper|Spices|110||251,10,3,64|3 oz tin|85|
Eggs|egg,eggs|Dairy & eggs||50|143,12.6,9.5,0.7|dozen|600|e
Butter|butter|Dairy & eggs|227|113|717,0.9,81,0.1|1 lb box|454|d
Olive oil|olive oil|Pantry|216||884,0,100,0|17 oz bottle|460|l
Chicken breasts|chicken breast,chicken breasts|Meat||225|120,22.5,2.6,0|1.5 lb pack|680|m
Whole chicken|whole chicken|Meat||1800|146,12.6,10.2,0|4 lb bird|1800|m
Ground beef|ground beef|Meat|225||254,17,20,0|1 lb pack|454|m
Breadcrumbs|breadcrumbs|Pantry|108||395,13,5,72|15 oz canister|425|g
Parmesan|parmesan|Dairy & eggs|100||431,38,29,4|8 oz wedge|227|d
Mozzarella|mozzarella|Dairy & eggs|113||300,22,22,2.2|16 oz bag|454|d
Ricotta|ricotta|Dairy & eggs|246||174,11,13,3|15 oz tub|425|d
Feta|feta|Dairy & eggs|150||265,14,21,4|8 oz block|227|d
Heavy cream|cream|Dairy & eggs|238||340,2.8,36,2.7|1 pint carton|473|dl
Marinara sauce|marinara|Pantry|250||50,1.4,1.5,8|24 oz jar|680|
Lasagna noodles|lasagna noodles|Pantry||21|371,13,1.5,75|1 lb box|454|g
Penne|penne|Pantry|100||371,13,1.5,75|1 lb box|454|g
Rice|rice|Pantry|190||365,7,0.7,80|2 lb bag|907|
Onions|onion,onions|Produce|160|150|40,1.1,0.1,9.3|||
Garlic|garlic|Produce||3|149,6.4,0.5,33|head|30|
Ginger|ginger|Produce|96||80,1.8,0.8,18|small piece|50|
Green beans|green beans|Produce|100||31,1.8,0.2,7|12 oz bag|340|
Potatoes|potato,potatoes|Produce||200|77,2,0.1,17|5 lb bag|2268|
Spinach|spinach|Produce|30||23,2.9,0.4,3.6|5 oz bag|142|
Basil|basil|Produce|24||23,3.2,0.6,2.7|bunch|28|
Thyme|thyme|Produce||1|101,5.6,1.7,24|bunch|20|
Lemons|lemon,lemons,lemon juice|Produce|500|100|25,0.6,0.2,8|||l
Limes|lime,limes|Produce||67|30,0.7,0.2,10|||
Apples|apple,apples|Produce||180|52,0.3,0.2,14|3 lb bag|1360|
Bananas|banana,bananas|Produce||118|89,1.1,0.3,23|||
Avocados|avocado,avocados|Produce||150|160,2,15,8.5|||
Red cabbage|cabbage|Produce|90||31,1.4,0.2,7|head|900|
Cucumbers|cucumber,cucumbers|Produce||300|15,0.7,0.1,3.6|||
Tomatoes|tomato,tomatoes|Produce||120|18,0.9,0.2,3.9|||
Crushed tomatoes|crushed tomatoes|Pantry||794|32,1.6,0.3,7|28 oz can|794|
Chickpeas|chickpeas|Pantry||240|139,7,2.6,22|15 oz can|240|
Black beans|black beans|Pantry||250|114,7.6,0.5,20|15 oz can|250|
Coconut milk|coconut milk|Pantry|240|400|197,2,21,3|13.5 oz can|400|l
Vegetable broth|vegetable broth,broth|Pantry|240||6,0.2,0.1,1|32 oz carton|907|l
Corn tortillas|corn tortilla,corn tortillas|Pantry||26|218,5.7,2.9,45|30-pack|780|
Olives|olives|Pantry|135||145,1,15,4|6 oz jar|170|
Cocoa powder|cocoa|Baking|85||228,20,14,58|8 oz tin|227|
Chocolate chips|chocolate chips|Baking|170||480,4,28,63|12 oz bag|340|d
Vanilla extract|vanilla|Baking|208||288,0,0,13|2 oz bottle|59|l
Maple syrup|maple syrup|Pantry|315||260,0,0,67|12 oz bottle|470|l
Sliced almonds|almonds|Baking|92||579,21,50,22|6 oz bag|170|n
Walnuts|walnuts|Baking|100||654,15,65,14|8 oz bag|227|n
Cinnamon|cinnamon|Spices|125||247,4,1,81|2.4 oz jar|67|
Curry powder|curry powder|Spices|100||325,14,14,56|2 oz jar|57|
Cumin|cumin|Spices|96||375,18,22,44|2 oz jar|57|
Oregano|oregano|Spices|48||265,9,4,69|0.75 oz jar|21|
`.trim().split('\n').map(r => {
  const [name, words, aisle, cup, each, nut, pkg, pkgG, flags] = r.split('|');
  return { name, words: words.split(','), aisle, cup: +cup, each: +each, nut: nut.split(',').map(Number), pkg, pkgG: +pkgG, flags };
});

const TAGS = {
  'Type': ['Breakfast', 'Appetizer', 'Main', 'Side', 'Soup', 'Dessert'],
  'Dietary': ['Gluten Free', 'Keto', 'Vegan-friendly', 'Vegetarian', 'Dairy Free', 'Nut Free'],
  'Difficulty': ['Easy', 'Medium', 'Challenging'],
  'Time': ['30 Minutes', '1 Hour', 'Weekend Project']
};
/* which ingredient flags contradict a dietary tag */
const DIET_RULES = { 'Gluten Free': 'g', 'Vegan-friendly': 'dem', 'Vegetarian': 'm', 'Dairy Free': 'd', 'Nut Free': 'n' };

/* substitutions, used on recipes and in the guides */
const SWAPS = {
  'Milk': [['Oat or soy milk', 'same amount', 'dem']],
  'Yogurt': [['Coconut yogurt', 'same amount', 'dem']],
  'Butter': [['Vegan baking stick', 'same amount', 'dem'], ['Olive oil', '¾ of the amount', 'dem']],
  'Eggs': [['Flax egg: 1 tbsp ground flax and 3 tbsp water', 'per egg', 'dem']],
  'All-purpose flour': [['1-to-1 gluten-free baking blend', 'same amount', 'g']],
  'Breadcrumbs': [['Gluten-free breadcrumbs', 'same amount', 'g']],
  'Penne': [['Gluten-free penne', 'same amount', 'g']],
  'Lasagna noodles': [['Gluten-free lasagna sheets', 'same amount', 'g'], ['Thin zucchini slices', 'same layers', 'g']],
  'Heavy cream': [['Full-fat coconut milk', 'same amount', 'dem']],
  'Mozzarella': [['Dairy-free shreds', 'same amount', 'dem']],
  'Ricotta': [['Blended firm tofu with lemon and salt', 'same amount', 'dem']],
  'Parmesan': [['Nutritional yeast', 'half the amount', 'dem']],
  'Feta': [['Marinated firm tofu', 'same amount', 'dem']],
  'Chocolate chips': [['Dairy-free dark chocolate chips', 'same amount', 'dem']],
  'Sliced almonds': [['Toasted pumpkin seeds', 'same amount', 'n']],
  'Walnuts': [['Toasted sunflower seeds', 'same amount', 'n']]
};

const seedState = () => {
  const day = 864e5, now = Date.now();
  const line = s => { const [t, n = ''] = s.split(' * '); return { t, n }; };
  const recipes = {};
  const R = (id, title, art, servings, mins, tags, ing, steps, notes = '') => {
    const groups = Array.isArray(ing) ? { Ingredients: ing } : ing;
    recipes[id] = {
      id, title, art, servings, mins, tags: tags.split(', '), history: [],
      sections: [
        ...Object.entries(groups).map(([t, l]) => ({ type: 'ingredients', title: t, lines: l.map(line) })),
        { type: 'instructions', title: 'Instructions', lines: steps.map(line) },
        ...(notes ? [{ type: 'notes', title: 'Notes', text: notes }] : [])
      ]
    };
  };

  R('overnight-oats', 'Overnight Oats', 'oats', 1, 10, 'Breakfast, 30 Minutes, Vegan-friendly, Easy',
    ['¼ cup rolled oats', '¼ cup milk * Whole or oat.', '1 Tb yogurt'],
    ['Measure ingredients.', 'Mix.', 'Leave overnight. * At least 5 hours.'],
    'Mix in different ingredients for different flavours.');
  R('blueberry-pancakes', 'Blueberry Pancakes', 'pancakes', 4, 30, 'Breakfast, 30 Minutes, Vegetarian, Nut Free, Easy',
    ['1½ cups flour', '1 tbsp baking powder', '2 tbsp sugar', '½ tsp salt', '1¼ cups milk', '1 egg', '3 tbsp melted butter', '1 cup blueberries * Frozen works. Do not thaw them.', '¼ cup maple syrup, to serve'],
    ['Whisk the flour, baking powder, sugar and salt.', 'Beat the milk, egg and butter, then stir into the dry mix. * Lumps are fine.', 'Rest the batter for 5 minutes.', 'Cook ¼ cup scoops on a medium griddle for 2 minutes, scattering berries on top.', 'Flip and cook until golden, about 1 minute more.'],
    'Keep finished pancakes warm in a 200°F oven.');
  R('chicken-parmesan', 'Chicken Parmesan', 'chickenparm', 4, 50, 'Main, 1 Hour, Nut Free, Medium',
    { Ingredients: ['4 chicken breasts, pounded thin', '½ cup flour', '2 eggs, beaten', '1 cup breadcrumbs', '½ cup grated parmesan', '¼ cup olive oil'], 'For the top': ['1½ cups marinara sauce', '1½ cups shredded mozzarella', '¼ cup basil leaves'] },
    ['Heat the oven to 425°F.', 'Dredge the chicken in flour, then egg, then the breadcrumbs mixed with parmesan.', 'Brown in hot oil for 3 minutes per side.', 'Top with sauce and mozzarella on a sheet pan. * Keep the edges bare so they stay crisp.', 'Bake for 12 minutes, until the chicken reaches 165°F.', 'Scatter with basil and serve.'],
    'Serve over spaghetti or with a green salad.');
  R('lasagna', 'Lasagna', 'lasagna', 8, 95, 'Main, Weekend Project, Nut Free, Challenging',
    { 'Meat sauce': ['1 lb ground beef', '1 onion, diced', '4 cloves garlic, minced', '1 can (28 oz) crushed tomatoes', '1 tsp dried oregano', '1 tsp salt'], 'Layers': ['12 lasagna noodles', '2 cups ricotta * Drain it if it looks wet.', '1 egg', '3 cups shredded mozzarella', '¾ cup grated parmesan', '½ cup basil leaves'] },
    ['Brown the beef with the onion and garlic.', 'Add the tomatoes, oregano and salt. Simmer for 20 minutes.', 'Boil the noodles until just tender, then drain.', 'Mix the ricotta with the egg and half the parmesan.', 'Layer sauce, noodles, ricotta and mozzarella three times.', 'Cover and bake at 375°F for 25 minutes.', 'Uncover and bake for 20 minutes more.', 'Rest for 15 minutes before cutting. * This keeps the layers together.'],
    'Assemble a day ahead and keep it covered in the fridge. Add 10 minutes to the covered bake.');
  R('pasta-bake', 'Pasta Bake', 'pastabake', 6, 45, 'Main, 1 Hour, Vegetarian, Nut Free, Easy',
    ['1 lb penne', '3 cups marinara sauce', '5 cups spinach', '1 cup ricotta', '2 cups shredded mozzarella', '1 tbsp olive oil'],
    ['Heat the oven to 400°F.', 'Boil the penne 2 minutes short of the packet time. * It finishes in the oven.', 'Fold in the sauce, spinach and ricotta.', 'Tip into an oiled baking dish and cover with mozzarella.', 'Bake for 25 minutes, until bubbling.']);
  R('green-beans', 'Garlic Green Beans', 'beans', 4, 15, 'Side, 30 Minutes, Keto, Gluten Free, Vegan-friendly, Easy',
    ['4 cups green beans, trimmed', '2 tbsp olive oil', '3 cloves garlic, sliced', '¼ cup sliced almonds', '1 tbsp lemon juice', '½ tsp salt'],
    ['Blanch the beans in salted water for 3 minutes, then chill in iced water.', 'Toast the almonds in oil until golden.', 'Add the garlic and cook for 1 minute.', 'Toss in the beans to warm through. Finish with lemon and salt.']);
  R('mashed-potatoes', 'Mashed Potatoes', 'mash', 6, 35, 'Side, 1 Hour, Gluten Free, Vegetarian, Nut Free, Easy',
    ['6 potatoes, peeled * Yukon Golds are best.', '½ cup butter', '¾ cup warm milk', '1½ tsp salt', '¼ tsp black pepper'],
    ['Cover the potatoes with cold salted water and bring to a boil.', 'Simmer for 20 minutes, until a knife slides in.', 'Drain and let them steam dry for 2 minutes.', 'Mash with the butter, then beat in the milk, salt and pepper.']);
  R('brownies', 'Fudge Brownies', 'brownies', 9, 45, 'Dessert, 1 Hour, Vegetarian, Nut Free, Easy',
    ['½ cup butter, melted', '1 cup sugar', '2 eggs', '1 tsp vanilla', '½ cup flour', '½ cup cocoa powder', '¼ tsp salt', '½ cup chocolate chips'],
    ['Heat the oven to 350°F and line an 8-inch pan.', 'Whisk the butter and sugar, then the eggs and vanilla.', 'Fold in the flour, cocoa and salt. Stir in the chips.', 'Bake for 25 minutes. * A toothpick should come out with moist crumbs.', 'Cool fully before slicing.']);
  R('apple-crumble', 'Apple Crumble', 'crumble', 8, 60, 'Dessert, 1 Hour, Vegetarian, Nut Free, Easy',
    { Filling: ['6 apples, sliced', '¼ cup sugar', '1 tsp cinnamon', '1 tbsp lemon juice'], Crumble: ['1 cup flour', '1 cup rolled oats', '¾ cup brown sugar', '½ cup cold butter'] },
    ['Heat the oven to 375°F.', 'Toss the apples with sugar, cinnamon and lemon in a baking dish.', 'Rub the crumble ingredients together until clumpy.', 'Scatter over the apples and bake for 40 minutes.', 'Rest for 10 minutes. Serve with cream or ice cream.']);
  R('chickpea-curry', 'Chickpea Curry', 'curry', 4, 30, 'Main, 30 Minutes, Vegan-friendly, Gluten Free, Dairy Free, Nut Free, Easy',
    ['2 tbsp olive oil', '1 onion, diced', '4 cloves garlic, minced', '1 tbsp grated ginger', '2 tbsp curry powder', '2 cans (15 oz) chickpeas, drained', '1 can (13.5 oz) coconut milk', '4 cups spinach', '1½ cups rice, to serve'],
    ['Soften the onion in the oil for 6 minutes.', 'Stir in the garlic, ginger and curry powder for 1 minute.', 'Add the chickpeas and coconut milk. Simmer for 12 minutes.', 'Wilt in the spinach and serve over rice.']);
  R('black-bean-tacos', 'Black Bean Tacos', 'tacos', 4, 25, 'Main, 30 Minutes, Vegan-friendly, Gluten Free, Dairy Free, Nut Free, Easy',
    ['1 tbsp olive oil', '2 cans (15 oz) black beans, drained', '2 tsp cumin', '12 corn tortillas', '2 cups shredded red cabbage', '2 avocados, sliced', '2 limes', '½ tsp salt'],
    ['Warm the beans in the oil with the cumin for 5 minutes.', 'Toss the cabbage with the juice of 1 lime and the salt.', 'Char the tortillas in a dry pan.', 'Fill with beans, cabbage and avocado. Serve with lime wedges.']);
  R('tomato-soup', 'Tomato Basil Soup', 'soup', 4, 30, 'Soup, 30 Minutes, Vegan-friendly, Gluten Free, Dairy Free, Nut Free, Easy',
    ['2 tbsp olive oil', '1 onion, diced', '3 cloves garlic', '1 can (28 oz) crushed tomatoes', '2 cups vegetable broth', '½ cup coconut milk', '½ cup basil leaves', '1 tsp salt'],
    ['Soften the onion and garlic in the oil for 8 minutes.', 'Add the tomatoes and broth. Simmer for 15 minutes.', 'Add the basil and blend until smooth.', 'Stir in the coconut milk and salt, saving a little for a swirl.']);
  R('banana-bread', 'Banana Bread', 'bananabread', 10, 70, 'Dessert, Weekend Project, Vegan-friendly, Dairy Free, Easy',
    ['3 bananas, very ripe', '½ cup olive oil', '¾ cup brown sugar', '¼ cup oat milk', '1 tsp vanilla', '1¾ cups flour', '1 tsp baking soda', '½ tsp salt', '½ cup walnuts, chopped'],
    ['Heat the oven to 350°F and line a loaf pan.', 'Mash the bananas with the oil, sugar, oat milk and vanilla.', 'Fold in the flour, baking soda and salt, then the walnuts.', 'Bake for 55 minutes. * Cover with foil if the top darkens early.']);
  R('cookies', 'Chocolate Chip Cookies', 'cookies', 24, 30, 'Dessert, 30 Minutes, Vegetarian, Nut Free, Easy',
    ['1 cup soft butter', '¾ cup sugar', '¾ cup brown sugar', '2 eggs', '2 tsp vanilla', '2¼ cups flour', '1 tsp baking soda', '1 tsp salt', '2 cups chocolate chips'],
    ['Heat the oven to 375°F.', 'Cream the butter with both sugars, then beat in the eggs and vanilla.', 'Mix in the flour, baking soda and salt. Fold in the chips.', 'Bake spoonfuls for 10 minutes. * They look underdone. They are not.', 'Cool on the pan for 5 minutes.'],
    'Mom always hid the second tray.');
  R('roast-chicken', 'Lemon Roast Chicken', 'roast', 5, 100, 'Main, Weekend Project, Keto, Gluten Free, Nut Free, Medium',
    ['1 whole chicken (4 lb)', '4 tbsp soft butter', '2 lemons', '6 cloves garlic', '8 sprigs thyme', '2 tsp salt', '½ tsp black pepper'],
    ['Heat the oven to 425°F. Pat the chicken dry.', 'Rub the butter, salt and pepper over and under the skin.', 'Stuff with lemon, garlic and thyme.', 'Roast for 75 minutes, until the thigh reaches 165°F.', 'Rest for 15 minutes before carving.']);
  R('greek-salad', 'Greek Salad', 'salad', 4, 15, 'Appetizer, 30 Minutes, Gluten Free, Vegetarian, Nut Free, Easy',
    ['4 tomatoes, in wedges', '1 cucumber, sliced', '½ onion, thinly sliced', '½ cup olives', '1 cup feta, cubed', '3 tbsp olive oil', '1 tbsp lemon juice', '1 tsp dried oregano'],
    ['Combine the tomatoes, cucumber, onion and olives.', 'Whisk the oil, lemon and oregano, then toss through.', 'Top with the feta and serve at once.']);

  /* an edit history to show off on two recipes: each entry is the version saved at that time */
  const snap = (id, change) => { const { history, ...r } = structuredClone(recipes[id]); change(r); return r; };
  const O = recipes['overnight-oats'], L = recipes['lasagna'];
  O.history = [
    { at: now - 2 * day, what: 'Added a note about flavours', snap: snap('overnight-oats', () => {}) },
    { at: now - 9 * day, what: 'Added yogurt', snap: snap('overnight-oats', r => { r.sections.pop(); }) },
    { at: now - 21 * day, what: 'Created the recipe', snap: snap('overnight-oats', r => { r.sections.pop(); r.sections[0].lines.pop(); r.sections[1].lines[2].n = ''; }) }
  ];
  L.history = [
    { at: now - 5 * day, what: 'Longer rest before cutting', snap: snap('lasagna', () => {}) },
    { at: now - 40 * day, what: 'Created the recipe', snap: snap('lasagna', r => { r.sections[2].lines[7] = { t: 'Rest for 5 minutes before cutting.', n: '' }; }) }
  ];
  for (const r of Object.values(recipes)) if (!r.history.length) { const { history, ...s } = structuredClone(r); r.history = [{ at: now - 30 * day, what: 'Created the recipe', snap: s }]; }

  const ch = (name, ...ids) => ({ id: name.toLowerCase().replace(/\W+/g, '-'), name, recipes: ids });
  return {
    recipes,
    books: [
      { id: 'cookbook', name: 'Cookbook', color: '#1f4e8c', pinned: true, art: 'lasagna', chapters: [ch('Breakfasts', 'overnight-oats', 'blueberry-pancakes'), ch('Mains', 'chicken-parmesan', 'lasagna', 'pasta-bake'), ch('Sides', 'green-beans', 'mashed-potatoes'), ch('Desserts', 'brownies', 'apple-crumble')] },
      { id: 'vegan', name: 'Vegan Cookbook', color: '#2f7a3b', pinned: false, art: 'curry', chapters: [ch('Mains', 'chickpea-curry', 'black-bean-tacos'), ch('Soups', 'tomato-soup'), ch('Baking', 'banana-bread')] },
      { id: 'moms', name: 'Mom’s Recipes', color: '#c5302a', pinned: false, art: 'cookies', chapters: [ch('Starters', 'greek-salad'), ch('Sunday Dinner', 'roast-chicken'), ch('Baking', 'cookies')] }
    ],
    menus: [
      { id: 'sunday', name: 'Sunday Family Dinner', guests: 8, recipes: ['greek-salad', 'lasagna', 'green-beans', 'apple-crumble'] },
      { id: 'brunch', name: 'Birthday Brunch', guests: 6, recipes: ['blueberry-pancakes', 'overnight-oats', 'banana-bread'] }
    ],
    grocery: { sources: [{ id: 'chicken-parmesan', servings: 4 }, { id: 'cookies', servings: 24 }], extra: ['Paper towels'], done: ['Salt', 'Olive oil'] },
    settings: { font: 'cookbook', size: 100, spacing: false, contrast: false, units: 'us', rate: 1 }
  };
};

const GUIDES = [
  { id: 'gluten-free', kind: 'Dietary restrictions', art: 'tacos', name: 'Gluten Free', tag: 'Gluten Free', intro: 'Gluten is a protein in wheat, barley and rye. People with celiac disease need to avoid it completely.',
    parts: [['Avoid', ['Wheat in every form, including spelt, semolina and couscous', 'Barley, rye and malt', 'Regular soy sauce, which is brewed with wheat']], ['Watch for', ['Oats. Choose ones labelled gluten-free, as they often share equipment with wheat', 'Shared toasters, colanders and wooden spoons', 'Flour used to thicken gravies and soups']], ['Read the label', ['In the US, “gluten-free” means under 20 parts per million']]], swaps: ['All-purpose flour', 'Breadcrumbs', 'Penne', 'Lasagna noodles'] },
  { id: 'keto', kind: 'Dietary restrictions', art: 'roast', name: 'Keto', tag: 'Keto', intro: 'A very low carbohydrate way of eating, commonly 20 to 50 g of carbs a day, with most energy from fat.',
    parts: [['Build meals around', ['Meat, fish and eggs', 'Leafy greens, green beans and zucchini', 'Olive oil, butter, nuts and cheese']], ['Limit', ['Bread, pasta, rice and oats', 'Potatoes and most root vegetables', 'Sugar, honey and most fruit']], ['Good to know', ['Check with a doctor first if you take medicine for diabetes or blood pressure']]], swaps: [] },
  { id: 'vegan', kind: 'Dietary restrictions', art: 'curry', name: 'Vegan', tag: 'Vegan-friendly', intro: 'No animal products at all: no meat, fish, dairy, eggs or honey.',
    parts: [['Protein to lean on', ['Chickpeas, lentils and black beans', 'Tofu, tempeh and edamame', 'Nuts, seeds and whole grains']], ['Hidden animal products', ['Gelatin in marshmallows and jellies', 'Fish sauce and anchovies in dressings', 'Whey or casein in bread and crackers']], ['Good to know', ['Vitamin B12 needs a fortified food or a supplement']]], swaps: ['Milk', 'Butter', 'Eggs', 'Heavy cream', 'Parmesan', 'Mozzarella'] },
  { id: 'allergies', kind: 'Dietary restrictions', art: 'cookies', name: 'Food Allergies', tag: 'Nut Free', intro: 'Nine foods cause most serious reactions in the US and must be named on packaged food labels.',
    parts: [['The nine major allergens', ['Milk, eggs, fish and shellfish', 'Tree nuts and peanuts', 'Wheat, soy and sesame']], ['Cooking for a guest', ['Ask what they react to, and how severely', 'Wash boards, knives and hands with soap before you start', 'Cook their portion first and keep it covered', 'Keep the packets so they can read the labels']], ['In an emergency', ['Trouble breathing or swelling of the face or throat: use an epinephrine auto-injector if prescribed, then call 911']]], swaps: ['Sliced almonds', 'Walnuts', 'Eggs', 'Milk'] },
  { id: 'blanching', kind: 'Techniques', art: 'beans', name: 'Blanching', intro: 'A short boil and a cold plunge. It sets the colour of green vegetables and keeps their snap.', recipe: 'green-beans',
    steps: ['Bring a large pot of well salted water to a rolling boil.', 'Fill a bowl with ice and water.', 'Boil the vegetables in small batches: 2 to 3 minutes for green beans.', 'Lift them straight into the ice water.', 'Drain and pat dry as soon as they are cold.'] },
  { id: 'searing', kind: 'Techniques', art: 'chickenparm', name: 'Searing', intro: 'High heat and patience give meat a deep brown crust, and most of its flavour.', recipe: 'chicken-parmesan',
    steps: ['Pat the meat dry. Water on the surface stops browning.', 'Heat a heavy pan, then add oil until it shimmers.', 'Lay the meat away from you and leave space between pieces.', 'Leave it alone until it releases easily from the pan.', 'Turn once, then finish to a safe temperature: 165°F for chicken.'] },
  { id: 'folding', kind: 'Techniques', art: 'brownies', name: 'Folding', intro: 'A gentle way to combine mixtures without knocking out air or toughening the flour.', recipe: 'brownies',
    steps: ['Use a wide, flexible spatula and a big bowl.', 'Cut down through the middle to the bottom.', 'Sweep along the base and lift the mixture over itself.', 'Turn the bowl a quarter and repeat.', 'Stop as soon as the last streaks disappear.'] },
  { id: 'baking-swaps', kind: 'Ingredients', art: 'bananabread', name: 'Baking Substitutions', intro: 'Out of something, or baking for someone who avoids it? These swaps hold up in most cakes, cookies and quick breads.',
    parts: [['Before you swap', ['Change one ingredient at a time the first time', 'Expect gluten-free batters to look thicker and need a short rest', 'Flax eggs bind well but do not add lift, so use them where only 1 or 2 eggs are called for']]], swaps: ['All-purpose flour', 'Butter', 'Eggs', 'Milk', 'Chocolate chips', 'Walnuts'] },
  { id: 'dairy-swaps', kind: 'Ingredients', art: 'mash', name: 'Dairy Substitutions', intro: 'What to reach for when milk, cream or cheese is off the table.',
    parts: [['Tips', ['Pick unsweetened plant milks for savoury dishes', 'Warm coconut milk gently, as a hard boil can split it', 'Season after swapping cheese, since most substitutes are less salty']]], swaps: ['Milk', 'Yogurt', 'Heavy cream', 'Ricotta', 'Mozzarella', 'Parmesan', 'Feta'] }
];
