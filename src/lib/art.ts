const RECIPE_ART: Record<string, string> = {
  '7-eleven-japan-inspired-egg-sando': 'art/7-eleven-japan-inspired-egg-sando.png',
  'apple-crumble-with-julia-collin-davison': 'art/apple-crumble.png',
  'baked-whole-salmon': 'art/baked-whole-salmon.png',
  'creamy-miso-chicken': 'art/creamy-miso-chicken.png',
  'creamy-mushroom-chicken': 'art/creamy-mushroom-chicken.png',
  'banana-bread': 'art/banana-bread.png',
  'no-knead-focaccia': 'art/no-knead-focaccia.png',
  'earthquake-cheese-bread': 'art/earthquake-cheese-bread.png',
  'japanese-pasta-salad': 'art/japanese-pasta-salad.png',
};

const RECIPE_BLURBS: Record<string, string> = {
  '7-eleven-japan-inspired-egg-sando': "Creamy egg salad on soft shokupan, inspired by Japan's 7-Eleven sando.",
  'apple-crumble-with-julia-collin-davison': 'Warm apples with a buttery, crumbly topping.',
  'baked-whole-salmon': 'Garlic butter, lemon, and a whole fillet straight from the oven.',
  'creamy-miso-chicken': 'Creamy miso garlic chicken with mushrooms and parmesan, all in one pan.',
  'creamy-mushroom-chicken': 'Golden chicken thighs in a creamy garlic mushroom and parmesan sauce, all in one skillet.',
  'banana-bread': 'Moist, tender, and perfect with chocolate chips.',
  'no-knead-focaccia': 'Easy, airy, and topped with cherry tomatoes and basil.',
  'earthquake-cheese-bread': 'Crispy on the outside, cheesy and soft inside.',
  'japanese-pasta-salad': 'Fusilli salad with cucumber, ham, egg, and Kewpie mayonnaise.',
};

export function assetUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
}

export function recipeArtSrc(recipeId: string): string {
  return assetUrl(RECIPE_ART[recipeId] ?? 'art/fallback-recipe.svg');
}

export function recipeDetailSrc(recipe: { id: string; photo?: string }): string {
  return recipe.photo ? assetUrl(recipe.photo) : recipeArtSrc(recipe.id);
}

export function recipeBlurb(recipeId: string, notes: string, tags: string[]): string {
  if (RECIPE_BLURBS[recipeId]) return RECIPE_BLURBS[recipeId];
  const note = notes.trim();
  if (note) {
    const sentence = note.split(/(?<=\.)\s/)[0] ?? note;
    return sentence.length > 110 ? `${sentence.slice(0, 107).trim()}…` : sentence;
  }
  return tags.slice(0, 3).join(' · ') || 'A cozy recipe worth keeping.';
}
