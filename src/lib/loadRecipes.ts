import type { Recipe, RecipeIndex } from '../types';
import { loadRecipesFromGitHub } from './github';
import { loadOverlay, loadToken, reconcileOverlay } from './storage';

function recipesBase(): string {
  return `${import.meta.env.BASE_URL}recipes`;
}

export async function loadStaticRecipes(): Promise<Recipe[]> {
  const indexResponse = await fetch(`${recipesBase()}/index.json`, { cache: 'no-cache' });
  if (!indexResponse.ok) throw new Error('Could not load the recipe index.');
  const index = (await indexResponse.json()) as RecipeIndex;
  const recipes = await Promise.all(
    index.recipes.map(async (id) => {
      const response = await fetch(`${recipesBase()}/${id}.json`, { cache: 'no-cache' });
      if (!response.ok) throw new Error(`Could not load recipe ${id}.`);
      return (await response.json()) as Recipe;
    }),
  );
  return recipes;
}

export function applyOverlay(recipes: Recipe[]): Recipe[] {
  const overlay = loadOverlay();
  const byId = new Map(recipes.map((recipe) => [recipe.id, recipe]));
  for (const id of overlay.deleted) byId.delete(id);
  for (const recipe of Object.values(overlay.recipes)) byId.set(recipe.id, recipe);
  const order = overlay.index ?? recipes.map((recipe) => recipe.id);
  const ordered: Recipe[] = [];
  for (const id of order) {
    const recipe = byId.get(id);
    if (recipe) {
      ordered.push(recipe);
      byId.delete(id);
    }
  }
  ordered.push(...byId.values());
  return ordered;
}

export async function loadRecipes(): Promise<Recipe[]> {
  const token = loadToken();
  let recipes: Recipe[] = [];
  if (token) {
    try {
      recipes = await loadRecipesFromGitHub(token);
    } catch {
      recipes = await loadStaticRecipes();
    }
  } else {
    recipes = await loadStaticRecipes();
  }
  reconcileOverlay(recipes);
  return applyOverlay(recipes);
}
