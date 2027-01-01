import { expect, test } from '@playwright/test';

test('browse, search, filter, and read a recipe on a phone viewport', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByText('Bunny Bistro')).toBeVisible();
  await expect(page.getByRole('heading', { name: '7-Eleven Japan-Inspired Egg Sando' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Baked Whole Salmon' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Creamy Miso Chicken' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Creamy Mushroom Chicken' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Apple Crumble with Julia Collin Davison' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Banana Bread' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Earthquake Cheese Bread' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'No-Knead Focaccia' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Japanese Pasta Salad' })).toBeVisible();

  await page.getByPlaceholder('Search recipes...').fill('Ghirardelli');
  await expect(page.getByRole('heading', { name: 'Banana Bread' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'No-Knead Focaccia' })).toHaveCount(0);

  await page.getByPlaceholder('Search recipes...').fill('');
  await expect(page.getByRole('button', { name: 'focaccia', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Filter' }).click();
  await page.getByRole('button', { name: 'focaccia', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Filter, 1 selected' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'No-Knead Focaccia' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Banana Bread' })).toHaveCount(0);
  await expect(page.getByText('Prep 10 min')).toHaveCount(0);
  await expect(page.getByText('Cook 30 min')).toBeVisible();
  await page.keyboard.press('Escape');

  await page.getByRole('link', { name: /No-Knead Focaccia/ }).click();
  await expect(page.getByRole('heading', { name: 'No-Knead Focaccia' })).toBeVisible();
  await expect(page.getByText('300g cherry tomatoes, cut in half')).toBeVisible();
  await expect(page.getByText('Servings')).toBeVisible();
  await expect(page.getByText('Added 300g halved cherry tomatoes and basil')).toBeVisible();
  await page.getByText('History').click();
  await expect(page.getByText('Original version (as from the source, saved 2026-12-10)')).toBeVisible();
});

test('shows japanese pasta salad with chill time and no history', async ({ page }) => {
  await page.goto('./#/recipe/japanese-pasta-salad');
  await expect(page.getByRole('heading', { name: 'Japanese Pasta Salad' })).toBeVisible();
  await expect(page.getByText('Fusilli salad with cucumber, ham, egg, and Kewpie mayonnaise.')).toBeVisible();
  await expect(page.getByText('4 (as side dish)')).toBeVisible();
  await expect(page.getByText('1 hr')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'For the Pasta' })).toBeVisible();
  await expect(page.getByText('113g uncooked fusilli', { exact: true })).toBeVisible();
  await expect(page.getByText('100g frozen salted edamame', { exact: true })).toBeVisible();
  await expect(page.getByText('You can keep the Japanese Pasta Salad for up to 2–3 days in the refrigerator.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Just One Cookbook, Namiko Hirasawa Chen' })).toHaveAttribute(
    'href',
    'https://www.justonecookbook.com/japanese-macaroni-salad/',
  );
  await expect(page.getByText('Video', { exact: true })).toHaveCount(0);
  await expect(page.getByText('History')).toHaveCount(0);
  await expect(page.getByText('not given')).toHaveCount(0);
  await expect(page.getByText('Japanese Macaroni Salad')).toHaveCount(0);
});

test('shows 7-eleven japan-inspired egg sando with source and no times, video, or history', async ({ page }) => {
  await page.goto('./#/recipe/7-eleven-japan-inspired-egg-sando');
  await expect(page.getByRole('heading', { name: '7-Eleven Japan-Inspired Egg Sando' })).toBeVisible();
  await expect(page.getByText("Creamy egg salad on soft shokupan, inspired by Japan's 7-Eleven sando.")).toBeVisible();
  await expect(page.getByText('Makes two sandwiches')).toBeVisible();
  await expect(page.getByText('¼ cup Kewpie mayo (start with 2 tbsp and mix to taste)', { exact: true })).toBeVisible();
  await expect(page.getByText('½ tsp fine sugar (optional)', { exact: true })).toBeVisible();
  await expect(page.getByText('¼ tsp fine salt', { exact: true })).toBeVisible();
  await expect(page.locator('.step-list').getByText('Finely mince the egg whites.', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('link', { name: "Craving Japan's Supremely Creamy 7-Eleven Tamago Sando? Try This" }),
  ).toHaveAttribute(
    'href',
    'https://www.8days.sg/eatanddrink/recipes/japanese-7-eleven-tamago-sando-recipe-creamy-egg-sandwich-856171',
  );
  await expect(page.getByText('8days, Annette Tan')).toBeVisible();
  await expect(page.locator('img.detail-art')).toHaveAttribute('src', /art\/7-eleven-japan-inspired-egg-sando\.png$/);
  await expect(page.locator('img.detail-photo')).toHaveCount(0);
  await expect(page.getByText('Prep', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Cook', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Total', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Video', { exact: true })).toHaveCount(0);
  await expect(page.getByText('History')).toHaveCount(0);
  await expect(page.getByText('not given')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Notes' })).toHaveCount(0);
  await expect(page.getByText('Finely mince three egg whites')).toHaveCount(0);
});

test('shows creamy miso chicken with source, video, and times', async ({ page }) => {
  await page.goto('./#/recipe/creamy-miso-chicken');
  await expect(page.getByRole('heading', { name: 'Creamy Miso Chicken' })).toBeVisible();
  await expect(page.getByText('Creamy miso garlic chicken with mushrooms and parmesan, all in one pan.')).toBeVisible();
  await expect(page.getByText('3–4 green onions', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Marinade' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Miso Mixture' })).toBeVisible();
  await expect(page.getByText('Servings')).toBeVisible();
  await expect(page.getByText('10 min')).toBeVisible();
  await expect(page.getByText('20 min')).toBeVisible();
  await expect(page.getByText('30 min')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Creamy Miso Chicken' })).toHaveAttribute(
    'href',
    'https://aaronandclaire.com/creamy-miso-chicken/',
  );
  await expect(
    page.getByRole('link', { name: 'One-Pan Creamy MISO Garlic Chicken That Will Change Your LIFE! 🔥' }),
  ).toHaveAttribute('href', 'https://youtu.be/yF1E6oTmzYw');
  await expect(page.getByText('History')).toHaveCount(0);
  await expect(page.getByText('not given')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Notes' })).toHaveCount(0);
});

test('shows creamy mushroom chicken without missing fields or history', async ({ page }) => {
  await page.goto('./#/recipe/creamy-mushroom-chicken');
  await expect(page.getByRole('heading', { name: 'Creamy Mushroom Chicken' })).toBeVisible();
  await expect(
    page.getByText('Golden chicken thighs in a creamy garlic mushroom and parmesan sauce, all in one skillet.'),
  ).toBeVisible();
  await expect(page.getByText('6 chicken thighs', { exact: true })).toBeVisible();
  await expect(page.getByText('Sprinkle fresh parsley on top.')).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'I Seriously Make This Mushroom Chicken 3 Times a Week! One Skillet Dinner' }),
  ).toHaveAttribute('href', 'https://youtu.be/MFxQdNCQnA8');
  await expect(page.getByText('YouTube, Million Rezepte')).toBeVisible();
  await expect(page.getByText('Servings', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Prep', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Cook', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Total', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Video', { exact: true })).toHaveCount(0);
  await expect(page.getByText('History')).toHaveCount(0);
  await expect(page.getByText('not given')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Notes' })).toHaveCount(0);
});

test('home cards keep illustrations and recipe details use a photo only when one exists', async ({ page }) => {
  await page.goto('./');
  const salmonCard = page.locator('.recipe-card', { hasText: 'Baked Whole Salmon' });
  await expect(salmonCard.locator('img.recipe-art')).toHaveAttribute('src', /art\/baked-whole-salmon\.png$/);
  await expect(salmonCard.locator('img.detail-photo')).toHaveCount(0);

  await page.goto('./#/recipe/baked-whole-salmon');
  await expect(page.locator('img.detail-photo')).toHaveAttribute('src', /photos\/baked-whole-salmon\.jpg$/);
  await expect(page.locator('img.detail-art')).toHaveCount(0);

  await page.goto('./#/recipe/banana-bread');
  await expect(page.locator('img.detail-art')).toHaveAttribute('src', /art\/banana-bread\.png$/);
  await expect(page.locator('img.detail-photo')).toHaveCount(0);
});

test('shows baked whole salmon without missing fields, a source link, or history', async ({ page }) => {
  await page.goto('./#/recipe/baked-whole-salmon');
  await expect(page.getByRole('heading', { name: 'Baked Whole Salmon' })).toBeVisible();
  await expect(page.getByText('Garlic butter, lemon, and a whole fillet straight from the oven.')).toBeVisible();
  await expect(page.getByText('15 min (+/- depending on thickness of fillet)')).toBeVisible();
  await expect(page.getByText('1 whole Norwegian salmon fillet, pin bones removed (from NTUC; ask them to remove all the pin bones)')).toBeVisible();
  await expect(page.getByText('Got my whole Norwegian salmon fillet from NTUC and asked them to remove all the pin bones.')).toBeVisible();
  await expect(page.getByText("Auntie Adeline's recipe")).toBeVisible();
  await expect(page.getByRole('link', { name: "Auntie Adeline's recipe" })).toHaveCount(0);
  await expect(page.getByText("Shannon's own recipe (pasted by Shannon)")).toHaveCount(0);
  await expect(page.getByText('Servings', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Prep', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Total', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Video', { exact: true })).toHaveCount(0);
  await expect(page.getByText('History')).toHaveCount(0);
  await expect(page.getByText('not given')).toHaveCount(0);
});

test('hides missing metadata and grouped ingredients on apple crumble', async ({ page }) => {
  await page.goto('./#/recipe/apple-crumble-with-julia-collin-davison');
  await expect(page.getByRole('heading', { name: 'Apple Crumble with Julia Collin Davison' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Filling (for two 8x8 inch metal pans)' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Topping' })).toBeVisible();
  await expect(page.getByText('1.4 kg apples (approx 7-8, diced)', { exact: true })).toBeVisible();
  await expect(page.getByText('12 Tbsp melted butter (170g)', { exact: true })).toBeVisible();
  await expect(page.getByText('1 1/2 cups rolled or quick-cook oats (135g)', { exact: true })).toBeVisible();
  await expect(page.locator('.step-list').getByText('Pre-heat oven to 200°C and bake for 30 min.', { exact: true })).toBeVisible();
  await expect(
    page.locator('.step-list').getByText(
      'Divide into two lightly greased 8x8 inch metal pans, cover with foil and put onto rimmed baking sheet(s).',
      { exact: true },
    ),
  ).toBeVisible();
  await expect(
    page.locator('.step-list').getByText(
      'Make the topping: mix the topping ingredients well, then spread over top of both pans and place back into oven for 30 min on top rack.',
      { exact: true },
    ),
  ).toBeVisible();
  await expect(page.getByText('Servings', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Prep', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Notes' })).toHaveCount(0);
  await expect(page.getByText('oats', { exact: true })).toBeVisible();
});

test('owner sign-in modal is available and visitors cannot edit', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Owner' }).click();
  await expect(page.getByRole('heading', { name: 'Owner Sign-In' })).toBeVisible();
  await expect(page.getByText('Contents: Read and write')).toBeVisible();
  await expect(page.getByLabel('GitHub personal access token')).toBeVisible();
  await page.getByRole('button', { name: 'Cancel' }).click();

  await page.goto('./#/recipe/banana-bread');
  await expect(page.getByRole('button', { name: 'Edit' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Delete' })).toHaveCount(0);
});
