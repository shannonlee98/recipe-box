import type { Recipe } from '../types';
import { allIngredients } from './fields';

export function recipeMatchesQuery(recipe: Recipe, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  if (recipe.title.toLowerCase().includes(needle)) return true;
  if (recipe.tags.some((tag) => tag.toLowerCase().includes(needle))) return true;
  return allIngredients(recipe).some((item) => item.toLowerCase().includes(needle));
}

export function recipeMatchesTags(recipe: Recipe, selectedTags: string[]): boolean {
  if (selectedTags.length === 0) return true;
  const tags = recipe.tags.map((tag) => tag.toLowerCase());
  return selectedTags.every((tag) => tags.includes(tag.toLowerCase()));
}

export function filterRecipes(recipes: Recipe[], query: string, selectedTags: string[]): Recipe[] {
  return recipes.filter(
    (recipe) => recipeMatchesQuery(recipe, query) && recipeMatchesTags(recipe, selectedTags),
  );
}

export function collectTags(recipes: Recipe[]): string[] {
  const tags = new Set<string>();
  for (const recipe of recipes) {
    for (const tag of recipe.tags) tags.add(tag);
  }
  return [...tags].sort((a, b) => a.localeCompare(b));
}
