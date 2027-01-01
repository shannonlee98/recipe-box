import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { isPresent } from '../src/lib/fields';
import { renderHistoryMarkdown } from '../src/lib/markdown';
import type { Recipe } from '../src/types';

function load(id: string): Recipe {
  return JSON.parse(readFileSync(path.resolve('recipes', `${id}.json`), 'utf8')) as Recipe;
}

describe('imported recipes', () => {
  it('keeps all nine recipes with verbatim cooking details', () => {
    const sando = load('7-eleven-japan-inspired-egg-sando');
    expect(sando.title).toBe('7-Eleven Japan-Inspired Egg Sando');
    expect(sando.dateSaved).toBe('2027-01-01');
    expect(sando.servings).toBe('Makes two sandwiches');
    expect(sando.tags).toEqual([
      'tamago sando',
      'egg sandwich',
      'egg salad',
      'japanese',
      'kewpie mayo',
      'shokupan',
      'snack',
    ]);
    expect(sando.ingredientGroups[0].items).toEqual([
      '4 eggs',
      '¼ cup Kewpie mayo (start with 2 tbsp and mix to taste)',
      '½ tsp fine sugar (optional)',
      '¼ tsp fine salt',
      '½ tsp ground black pepper',
      '1 tbsp butter, at room temperature',
      '4 slices soft white bread (preferably shokupan)',
    ]);
    expect(sando.steps).toHaveLength(8);
    expect(sando.steps[4]).toBe('Finely mince the egg whites.');
    expect(sando.steps[7]).toBe('Cut sandwiches diagonally in half and serve.');
    expect(sando.source).toEqual({
      url: 'https://www.8days.sg/eatanddrink/recipes/japanese-7-eleven-tamago-sando-recipe-creamy-egg-sandwich-856171',
      label: "Craving Japan's Supremely Creamy 7-Eleven Tamago Sando? Try This",
      detail: '8days, Annette Tan',
    });
    expect(sando.video).toBeNull();
    expect(sando.historyMarkdown).toBe('');
    expect(sando.notes).toBe('');
    expect(sando.photo).toBeUndefined();
    expect(isPresent(sando.prepTime)).toBe(false);
    expect(isPresent(sando.cookTime)).toBe(false);
    expect(isPresent(sando.totalTime)).toBe(false);

    const salad = load('japanese-pasta-salad');
    expect(salad.title).toBe('Japanese Pasta Salad');
    expect(salad.dateSaved).toBe('2026-12-29');
    expect(salad.servings).toBe('4 (as side dish)');
    expect(salad.prepTime).toBe('15 min');
    expect(salad.cookTime).toBe('15 min');
    expect(salad.coolTime).toBe('1 hr');
    expect(salad.totalTime).toBe('30 min');
    expect(salad.tags).toEqual([
      'salad',
      'fusilli',
      'pasta',
      'japanese',
      'side dish',
      'cucumber',
      'ham',
      'edamame',
      'corn',
      'kewpie mayonnaise',
    ]);
    expect(salad.ingredientGroups.map((group) => group.name)).toEqual([
      'For the Pasta',
      'For the Salad',
      'For the Dressing',
    ]);
    expect(salad.ingredientGroups[0].items[0]).toBe('113g uncooked fusilli');
    expect(salad.ingredientGroups[1].items).toContain('100g frozen salted edamame');
    expect(salad.steps).toHaveLength(20);
    expect(salad.steps[8]).toBe('Reheat 100g frozen salted edamame and 50g frozen corn in hot water, then drain.');
    expect(salad.steps[19]).toBe('You can keep the Japanese Pasta Salad for up to 2–3 days in the refrigerator.');
    expect(salad.source).toEqual({
      url: 'https://www.justonecookbook.com/japanese-macaroni-salad/',
      label: 'https://www.justonecookbook.com/japanese-macaroni-salad/',
      detail: 'Just One Cookbook, Namiko Hirasawa Chen',
    });
    expect(salad.video).toBeNull();
    expect(salad.historyMarkdown).toBe('');

    const miso = load('creamy-miso-chicken');
    expect(miso.title).toBe('Creamy Miso Chicken');
    expect(miso.dateSaved).toBe('2026-12-29');
    expect(miso.servings).toBe('4');
    expect(miso.prepTime).toBe('10 min');
    expect(miso.cookTime).toBe('20 min');
    expect(miso.totalTime).toBe('30 min');
    expect(miso.tags).toEqual(['chicken', 'miso', 'garlic', 'mushroom', 'creamy', 'parmesan', 'one pan', 'dinner', 'main']);
    expect(miso.ingredientGroups.map((group) => group.name)).toEqual(['', 'Marinade', 'Miso Mixture']);
    expect(miso.ingredientGroups[0].items).toContain('3–4 green onions');
    expect(miso.ingredientGroups[0].items).toHaveLength(12);
    expect(miso.steps).toHaveLength(9);
    expect(miso.steps[8]).toBe(
      'Garnish with the green parts of the green onions and serve with your favorite pasta, bread, or rice. Enjoy!',
    );
    expect(miso.source).toEqual({
      url: 'https://aaronandclaire.com/creamy-miso-chicken/',
      label: 'Creamy Miso Chicken',
      detail: 'Aaron and Claire',
    });
    expect(miso.video).toEqual({
      url: 'https://youtu.be/yF1E6oTmzYw',
      label: 'One-Pan Creamy MISO Garlic Chicken That Will Change Your LIFE! 🔥',
      detail: 'YouTube, Aaron and Claire',
    });
    expect(miso.historyMarkdown).toBe('');
    expect(miso.notes).toBe('');

    const chicken = load('creamy-mushroom-chicken');
    expect(chicken.title).toBe('Creamy Mushroom Chicken');
    expect(chicken.dateSaved).toBe('2026-12-29');
    expect(chicken.tags).toEqual(['chicken', 'mushroom', 'skillet', 'one pan', 'creamy', 'parmesan', 'dinner', 'main']);
    expect(chicken.ingredientGroups[0].items).toEqual([
      '6 chicken thighs',
      '250g cremini or white mushrooms',
      '1 shallot, finely chopped',
      '2 garlic cloves, minced',
      '1 cup (240 ml) heavy cream',
      '¼ cup (30g) grated parmesan or mozzarella',
      'Salt, black pepper',
      'Fresh parsley',
      'Olive oil and a little butter, for the skillet',
      'Butter, for the mushrooms',
    ]);
    expect(chicken.steps).toHaveLength(11);
    expect(chicken.steps[10]).toBe('Sprinkle fresh parsley on top.');
    expect(chicken.source).toEqual({
      url: 'https://youtu.be/MFxQdNCQnA8',
      label: 'I Seriously Make This Mushroom Chicken 3 Times a Week! One Skillet Dinner',
      detail: 'YouTube, Million Rezepte',
    });
    expect(chicken.video).toBeNull();
    expect(chicken.historyMarkdown).toBe('');
    expect(chicken.notes).toBe('');
    expect(isPresent(chicken.servings)).toBe(false);
    expect(isPresent(chicken.prepTime)).toBe(false);
    expect(isPresent(chicken.cookTime)).toBe(false);
    expect(isPresent(chicken.totalTime)).toBe(false);

    const salmon = load('baked-whole-salmon');
    expect(salmon.title).toBe('Baked Whole Salmon');
    expect(salmon.dateSaved).toBe('2026-12-29');
    expect(salmon.tags).toEqual(['salmon', 'fish', 'seafood', 'baked', 'lemon', 'garlic butter', 'main']);
    expect(salmon.cookTime).toBe('15 min (+/- depending on thickness of fillet)');
    expect(salmon.ingredientGroups[0].items).toEqual([
      '1 whole Norwegian salmon fillet, pin bones removed (from NTUC; ask them to remove all the pin bones)',
      'Butter, a generous amount',
      'Minced garlic',
      'Fresh lemon, for juice',
      'Salt and pepper',
      'Herbs (optional)',
      'Lemon, thinly sliced, to garnish',
    ]);
    expect(salmon.steps).toHaveLength(6);
    expect(salmon.steps[5]).toBe(
      'Bake in a preheated oven at 200°C for about 15 minutes, more or less depending on the thickness of the fillet.',
    );
    expect(salmon.notes).toBe('Got my whole Norwegian salmon fillet from NTUC and asked them to remove all the pin bones.');
    expect(salmon.source).toEqual({
      url: '',
      label: "Auntie Adeline's recipe",
      detail: '',
    });
    expect(salmon.video).toBeNull();
    expect(salmon.historyMarkdown).toBe('');
    expect(salmon.photo).toBe('photos/baked-whole-salmon.jpg');
    expect(salmon.photoWidth).toBe(800);
    expect(salmon.photoHeight).toBe(532);
    expect(isPresent(salmon.servings)).toBe(false);
    expect(isPresent(salmon.prepTime)).toBe(false);
    expect(isPresent(salmon.totalTime)).toBe(false);

    const apple = load('apple-crumble-with-julia-collin-davison');
    expect(apple.title).toBe('Apple Crumble with Julia Collin Davison');
    expect(apple.ingredientGroups.map((group) => group.name)).toEqual([
      'Filling (for two 8x8 inch metal pans)',
      'Topping',
    ]);
    expect(apple.ingredientGroups[0].items).toEqual([
      '1.4 kg apples (approx 7-8, diced)',
      '2 Tbsp lemon juice (30g)',
      '2 Tbsp white sugar (25g)',
      '1/2 tsp table salt',
      '1 tsp cinnamon',
    ]);
    expect(apple.ingredientGroups[1].items).toEqual([
      '3 cups flour (420g)',
      '1 1/2 cups brown sugar (300g)',
      '1 1/2 cups rolled or quick-cook oats (135g)',
      '2 Tbsp vanilla extract (30g)',
      '1 1/2 tsp table salt',
      '2 Tbsp water (30g)',
      '12 Tbsp melted butter (170g)',
    ]);
    expect(apple.steps[2]).toBe(
      'Divide into two lightly greased 8x8 inch metal pans, cover with foil and put onto rimmed baking sheet(s).',
    );
    expect(apple.steps[3]).toBe('Pre-heat oven to 200°C and bake for 30 min.');
    expect(apple.steps[4]).toBe(
      'Make the topping: mix the topping ingredients well, then spread over top of both pans and place back into oven for 30 min on top rack.',
    );
    expect(apple.tags).toEqual(['dessert', 'apple', 'crumble', 'baking', 'oats']);
    expect(apple.cookTime).toBe('60 min (30 min + 30 min)');
    expect(isPresent(apple.servings)).toBe(false);
    expect(isPresent(apple.notes)).toBe(false);

    const banana = load('banana-bread');
    expect(banana.coolTime).toBe('20 min');
    expect(banana.video?.url).toBe('https://youtu.be/Ob8eL4mMOys');
    expect(banana.ingredientGroups[0].items).toContain('100g Ghirardelli bittersweet chocolate chips');

    const earthquake = load('earthquake-cheese-bread');
    expect(earthquake.steps).toHaveLength(12);
    expect(earthquake.steps[10]).toBe('Bake at 170°C for 25 minutes.');
    expect(isPresent(earthquake.prepTime)).toBe(false);

    const focaccia = load('no-knead-focaccia');
    expect(focaccia.servings).toBe('6');
    expect(focaccia.ingredientGroups[0].items).toContain('300g cherry tomatoes, cut in half');
    expect(focaccia.notes).toContain('Added 300g halved cherry tomatoes and basil');
  });

  it('preserves history sections from the original markdown', () => {
    const apple = load('apple-crumble-with-julia-collin-davison');
    const markdown = readFileSync(path.resolve('recipes/markdown/apple-crumble-with-julia-collin-davison.md'), 'utf8');
    const history = markdown.split('## History')[1].trim();
    expect(apple.historyMarkdown).toBe(history);
    expect(renderHistoryMarkdown(apple.historyMarkdown)).toContain('Original pasted text');
    expect(apple.historyMarkdown).toContain("### Edit (2026-12-23): Shannon's changes");
    expect(apple.historyMarkdown).toContain("### Edit (2026-12-28): Shannon's two-pan version");
    expect(apple.historyMarkdown).toContain('1.4 kg apples (approx 7-8, diced)');
  });
});
