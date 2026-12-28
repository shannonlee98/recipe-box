import type { Recipe } from '../types';
import { todayIsoDate } from './fields';

function snapshot(recipe: Recipe): string {
  const groups = recipe.ingredientGroups
    .map((group) => {
      const heading = group.name ? `**${group.name}**\n\n` : '';
      return `${heading}${group.items.map((item) => `- ${item}`).join('\n')}`;
    })
    .join('\n\n');

  const meta = [
    recipe.servings ? `- Servings: ${recipe.servings}` : null,
    recipe.prepTime ? `- Prep time: ${recipe.prepTime}` : null,
    recipe.cookTime ? `- Cook time: ${recipe.cookTime}` : null,
    recipe.coolTime ? `- Cool time: ${recipe.coolTime}` : null,
    recipe.totalTime ? `- Total time: ${recipe.totalTime}` : null,
    recipe.tags.length ? `- Tags: ${recipe.tags.join(', ')}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  return [
    `Title: ${recipe.title}`,
    meta,
    '',
    '**Ingredients**',
    '',
    groups,
    '',
    '**Steps**',
    '',
    recipe.steps.map((step, index) => `${index + 1}. ${step}`).join('\n'),
    recipe.notes ? `\n**Notes**\n\n${recipe.notes}` : '',
  ]
    .filter((block) => block !== '')
    .join('\n');
}

export function appendEditHistory(previous: Recipe, next: Recipe, note = 'updated in Recipe Box'): Recipe {
  const entry = [
    `### Edit (${todayIsoDate()}): ${note}`,
    '',
    'Previous version:',
    '',
    snapshot(previous),
  ].join('\n');

  return {
    ...next,
    historyMarkdown: [previous.historyMarkdown.trim(), entry].filter(Boolean).join('\n\n'),
  };
}

export function createHistory(recipe: Recipe): string {
  return [`### Created (${todayIsoDate()}): added in Recipe Box`, '', snapshot(recipe)].join('\n');
}
