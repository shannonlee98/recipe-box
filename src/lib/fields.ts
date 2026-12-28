export function isPresent(value: string | null | undefined): value is string {
  if (!value) return false;
  const normalized = value.trim().toLowerCase();
  return normalized !== '' && normalized !== 'not given' && normalized !== '—' && normalized !== '-';
}

export function slugify(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function allIngredients(recipe: { ingredientGroups: { items: string[] }[] }): string[] {
  return recipe.ingredientGroups.flatMap((group) => group.items);
}
