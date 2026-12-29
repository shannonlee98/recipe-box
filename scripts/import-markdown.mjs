import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const markdownDir = path.resolve('recipes/markdown');
const outDir = path.resolve('recipes');

function slugify(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function parseMetaValue(raw) {
  return raw.trim();
}

function isMissing(value) {
  if (!value) return true;
  const normalized = value.trim().toLowerCase();
  return normalized === 'not given' || normalized === '—' || normalized === '-';
}

function parseLink(value) {
  const match = value.match(/^\[([^\]]+)\]\(([^)]+)\)\s*(.*)$/);
  if (match) {
    return {
      url: match[2],
      label: match[1],
      detail: match[3].replace(/^\(|\)$/g, '').trim(),
    };
  }
  const urlMatch = value.match(/^(https?:\/\/\S+)\s*(.*)$/);
  if (urlMatch) {
    return {
      url: urlMatch[1],
      label: urlMatch[1],
      detail: urlMatch[2].replace(/^\(|\)$/g, '').trim(),
    };
  }
  return { url: '', label: value, detail: '' };
}

function parseMarkdown(markdown, filename) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const title = lines.find((line) => line.startsWith('# '))?.slice(2).trim();
  if (!title) throw new Error(`Missing title in ${filename}`);

  const meta = {};
  for (const line of lines) {
    const match = line.match(/^- \*\*(.+?):\*\*\s*(.*)$/);
    if (match) meta[match[1].trim()] = parseMetaValue(match[2]);
  }

  const sections = {};
  let current = null;
  for (const line of lines) {
    const heading = line.match(/^## (.+)$/);
    if (heading) {
      current = heading[1].trim();
      sections[current] = [];
      continue;
    }
    if (current) sections[current].push(line);
  }

  const ingredientGroups = [];
  let group = { name: '', items: [] };
  for (const line of sections.Ingredients ?? []) {
    const groupMatch = line.match(/^\*\*(.+?)\*\*(?:\s+(\(.+\)))?$/);
    if (groupMatch) {
      if (group.items.length || group.name) ingredientGroups.push(group);
      const suffix = groupMatch[2] ? ` ${groupMatch[2].trim()}` : '';
      group = { name: `${groupMatch[1].trim()}${suffix}`, items: [] };
      continue;
    }
    const itemMatch = line.match(/^- (.+)$/);
    if (itemMatch) group.items.push(itemMatch[1]);
  }
  if (group.items.length || group.name) ingredientGroups.push(group);

  const steps = (sections.Steps ?? [])
    .map((line) => line.match(/^\d+\.\s+(.*)$/)?.[1])
    .filter(Boolean);

  const notesRaw = (sections.Notes ?? []).join('\n').trim();
  const notes = isMissing(notesRaw) ? '' : notesRaw;

  const historyMarkdown = (sections.History ?? []).join('\n').trim();

  const source = meta.Source ? parseLink(meta.Source) : null;
  const video = meta.Video ? parseLink(meta.Video) : null;

  const tags = (meta.Tags ?? '')
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);

  const field = (key) => {
    const value = meta[key] ?? '';
    return isMissing(value) ? '' : value;
  };

  return {
    id: filename.replace(/\.md$/, '') || slugify(title),
    title,
    dateSaved: field('Date saved'),
    tags,
    servings: field('Servings'),
    prepTime: field('Prep time'),
    cookTime: field('Cook time'),
    coolTime: field('Cool time') || field('Chill time'),
    totalTime: field('Total time'),
    source,
    video,
    ingredientGroups,
    steps,
    notes,
    historyMarkdown,
  };
}

const files = (await readdir(markdownDir)).filter((file) => file.endsWith('.md')).sort();
await mkdir(outDir, { recursive: true });

const ids = [];
for (const file of files) {
  const markdown = await readFile(path.join(markdownDir, file), 'utf8');
  const recipe = parseMarkdown(markdown, file);
  try {
    const existing = JSON.parse(await readFile(path.join(outDir, `${recipe.id}.json`), 'utf8'));
    if (existing.photo) {
      recipe.photo = existing.photo;
      if (existing.photoWidth) recipe.photoWidth = existing.photoWidth;
      if (existing.photoHeight) recipe.photoHeight = existing.photoHeight;
    }
  } catch {
    // New recipes have no saved photo yet.
  }
  ids.push(recipe.id);
  await writeFile(path.join(outDir, `${recipe.id}.json`), `${JSON.stringify(recipe, null, 2)}\n`);
}

const recipes = [];
for (const id of ids) {
  recipes.push(JSON.parse(await readFile(path.join(outDir, `${id}.json`), 'utf8')));
}
recipes.sort((a, b) => (b.dateSaved || '').localeCompare(a.dateSaved || '') || a.title.localeCompare(b.title));

await writeFile(
  path.join(outDir, 'index.json'),
  `${JSON.stringify({ recipes: recipes.map((recipe) => recipe.id) }, null, 2)}\n`,
);

console.log(`Imported ${ids.length} recipes: ${ids.join(', ')}`);
