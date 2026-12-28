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
  it('keeps all four recipes with verbatim cooking details', () => {
    const apple = load('apple-crumble-with-julia-collin-davison');
    expect(apple.title).toBe('Apple Crumble with Julia Collin Davison');
    expect(apple.ingredientGroups.map((group) => group.name)).toEqual(['Filling', 'Topping']);
    expect(apple.ingredientGroups[0].items).toContain('1.8 kg apples (diced)');
    expect(apple.steps[3]).toBe('Pre-heat oven to 200°C and bake for 30 min.');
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
  });
});
