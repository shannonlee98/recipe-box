import type { Recipe } from '../types';

const TOKEN_KEY = 'recipe-box-github-token';
const OVERLAY_KEY = 'recipe-box-overlay';

export type OverlayState = {
  recipes: Record<string, Recipe>;
  deleted: string[];
  index: string[] | null;
};

export function loadToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function saveToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export function loadOverlay(): OverlayState {
  try {
    const raw = localStorage.getItem(OVERLAY_KEY);
    if (!raw) return { recipes: {}, deleted: [], index: null };
    const parsed = JSON.parse(raw) as OverlayState;
    return {
      recipes: parsed.recipes ?? {},
      deleted: parsed.deleted ?? [],
      index: parsed.index ?? null,
    };
  } catch {
    return { recipes: {}, deleted: [], index: null };
  }
}

export function saveOverlay(overlay: OverlayState): void {
  localStorage.setItem(OVERLAY_KEY, JSON.stringify(overlay));
}

export function upsertOverlayRecipe(recipe: Recipe, index: string[]): void {
  const overlay = loadOverlay();
  overlay.recipes[recipe.id] = recipe;
  overlay.deleted = overlay.deleted.filter((id) => id !== recipe.id);
  overlay.index = index;
  saveOverlay(overlay);
}

export function markOverlayDeleted(id: string, index: string[]): void {
  const overlay = loadOverlay();
  delete overlay.recipes[id];
  if (!overlay.deleted.includes(id)) overlay.deleted.push(id);
  overlay.index = index;
  saveOverlay(overlay);
}

export function reconcileOverlay(fetched: Recipe[]): OverlayState {
  const overlay = loadOverlay();
  const fetchedById = new Map(fetched.map((recipe) => [recipe.id, recipe]));
  for (const [id, recipe] of Object.entries(overlay.recipes)) {
    const current = fetchedById.get(id);
    if (current && JSON.stringify(current) === JSON.stringify(recipe)) {
      delete overlay.recipes[id];
    }
  }
  overlay.deleted = overlay.deleted.filter((id) => fetchedById.has(id));
  if (overlay.index) {
    const fetchedIds = fetched.map((recipe) => recipe.id).sort().join(',');
    const overlayIds = overlay.index.slice().sort().join(',');
    if (fetchedIds === overlayIds && overlay.deleted.length === 0 && Object.keys(overlay.recipes).length === 0) {
      overlay.index = null;
    }
  }
  saveOverlay(overlay);
  return overlay;
}
