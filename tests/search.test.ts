import { describe, expect, it } from 'vitest';
import { collectTags, filterRecipes } from '../src/lib/search';
import type { Recipe } from '../src/types';
import apple from '../recipes/apple-crumble-with-julia-collin-davison.json';
import banana from '../recipes/banana-bread.json';
import earthquake from '../recipes/earthquake-cheese-bread.json';
import focaccia from '../recipes/no-knead-focaccia.json';

const recipes = [apple, banana, earthquake, focaccia] as Recipe[];

describe('recipe search and tags', () => {
  it('finds recipes by title, ingredient, and tag', () => {
    expect(filterRecipes(recipes, 'focaccia', []).map((recipe) => recipe.id)).toEqual(['no-knead-focaccia']);
    expect(filterRecipes(recipes, 'Ghirardelli', []).map((recipe) => recipe.id)).toEqual(['banana-bread']);
    expect(filterRecipes(recipes, 'crumble', []).map((recipe) => recipe.id)).toEqual([
      'apple-crumble-with-julia-collin-davison',
    ]);
  });

  it('filters by selected tag pills', () => {
    expect(filterRecipes(recipes, '', ['dessert']).map((recipe) => recipe.id)).toEqual([
      'apple-crumble-with-julia-collin-davison',
    ]);
    expect(filterRecipes(recipes, '', ['oats']).map((recipe) => recipe.id)).toEqual([
      'apple-crumble-with-julia-collin-davison',
    ]);
    expect(filterRecipes(recipes, 'bread', ['banana']).map((recipe) => recipe.id)).toEqual(['banana-bread']);
  });

  it('collects unique tags', () => {
    expect(collectTags(recipes)).toContain('baking');
    expect(collectTags(recipes)).toContain('focaccia');
    expect(collectTags(recipes)).toContain('oats');
  });
});
