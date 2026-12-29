export type RecipeLink = {
  url: string;
  label: string;
  detail: string;
};

export type IngredientGroup = {
  name: string;
  items: string[];
};

export type Recipe = {
  id: string;
  title: string;
  dateSaved: string;
  tags: string[];
  servings: string;
  prepTime: string;
  cookTime: string;
  coolTime: string;
  totalTime: string;
  source: RecipeLink | null;
  video: RecipeLink | null;
  ingredientGroups: IngredientGroup[];
  steps: string[];
  notes: string;
  historyMarkdown: string;
  photo?: string;
  photoWidth?: number;
  photoHeight?: number;
};

export type RecipeIndex = {
  recipes: string[];
};

export type OwnerSession = {
  token: string;
  login: string;
};
