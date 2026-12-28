import type { Recipe, RecipeIndex } from '../types';

export const REPO_OWNER = 'shannonlee98';
export const REPO_NAME = 'recipe-box';
export const REPO_FULL_NAME = `${REPO_OWNER}/${REPO_NAME}`;

const API = 'https://api.github.com';

type GitHubFile = {
  sha: string;
  content: string;
  encoding: string;
};

function headers(token: string): HeadersInit {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'X-GitHub-Api-Version': '2022-11-28',
  };
}

function decodeBase64(content: string): string {
  const binary = atob(content.replace(/\n/g, ''));
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function encodeBase64(content: string): string {
  const bytes = new TextEncoder().encode(content);
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

async function githubFetch(token: string, path: string, init?: RequestInit): Promise<Response> {
  return fetch(`${API}${path}`, {
    ...init,
    headers: {
      ...headers(token),
      ...(init?.headers ?? {}),
    },
  });
}

export async function verifyOwnerToken(token: string): Promise<{ login: string }> {
  const userResponse = await githubFetch(token, '/user');
  if (!userResponse.ok) {
    throw new Error('That token could not be verified. Check that it was copied correctly.');
  }
  const user = (await userResponse.json()) as { login?: string };
  if (user.login !== REPO_OWNER) {
    throw new Error(`This token belongs to ${user.login ?? 'another account'}, not ${REPO_OWNER}.`);
  }

  const repoResponse = await githubFetch(token, `/repos/${REPO_FULL_NAME}`);
  if (!repoResponse.ok) {
    throw new Error(`This token cannot access ${REPO_FULL_NAME}.`);
  }
  const repo = (await repoResponse.json()) as { permissions?: { push?: boolean } };
  if (!repo.permissions?.push) {
    throw new Error(`This token does not have write access to ${REPO_FULL_NAME}.`);
  }

  const contentsResponse = await githubFetch(token, `/repos/${REPO_FULL_NAME}/contents/recipes/index.json`);
  if (!contentsResponse.ok) {
    throw new Error('This token cannot read recipe files. Grant Contents: Read and write.');
  }

  return { login: user.login };
}

async function getFile(token: string, path: string): Promise<GitHubFile | null> {
  const response = await githubFetch(token, `/repos/${REPO_FULL_NAME}/contents/${path}?ref=main`);
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Could not read ${path} from GitHub.`);
  }
  return (await response.json()) as GitHubFile;
}

async function putFile(token: string, path: string, content: string, message: string, sha?: string): Promise<void> {
  const response = await githubFetch(token, `/repos/${REPO_FULL_NAME}/contents/${path}`, {
    method: 'PUT',
    body: JSON.stringify({
      message,
      content: encodeBase64(content),
      branch: 'main',
      sha,
    }),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Could not save ${path} to GitHub. ${detail}`);
  }
}

async function deleteFile(token: string, path: string, message: string, sha: string): Promise<void> {
  const response = await githubFetch(token, `/repos/${REPO_FULL_NAME}/contents/${path}`, {
    method: 'DELETE',
    body: JSON.stringify({
      message,
      sha,
      branch: 'main',
    }),
  });
  if (!response.ok) {
    throw new Error(`Could not delete ${path} from GitHub.`);
  }
}

export async function loadRecipesFromGitHub(token: string): Promise<Recipe[]> {
  const indexFile = await getFile(token, 'recipes/index.json');
  if (!indexFile) throw new Error('Recipe index is missing on GitHub.');
  const index = JSON.parse(decodeBase64(indexFile.content)) as RecipeIndex;
  const recipes: Recipe[] = [];
  for (const id of index.recipes) {
    const file = await getFile(token, `recipes/${id}.json`);
    if (!file) continue;
    recipes.push(JSON.parse(decodeBase64(file.content)) as Recipe);
  }
  return recipes;
}

async function loadIndex(token: string): Promise<{ index: RecipeIndex; sha: string }> {
  const file = await getFile(token, 'recipes/index.json');
  if (!file) throw new Error('Recipe index is missing on GitHub.');
  return {
    index: JSON.parse(decodeBase64(file.content)) as RecipeIndex,
    sha: file.sha,
  };
}

export async function saveRecipeToGitHub(token: string, recipe: Recipe, isNew: boolean): Promise<string[]> {
  const path = `recipes/${recipe.id}.json`;
  const existing = await getFile(token, path);
  if (isNew && existing) {
    throw new Error('A recipe with this name already exists.');
  }
  await putFile(
    token,
    path,
    `${JSON.stringify(recipe, null, 2)}\n`,
    isNew ? `Add recipe: ${recipe.title}` : `Update recipe: ${recipe.title}`,
    existing?.sha,
  );

  const { index, sha } = await loadIndex(token);
  if (!index.recipes.includes(recipe.id)) {
    index.recipes.unshift(recipe.id);
    await putFile(token, 'recipes/index.json', `${JSON.stringify(index, null, 2)}\n`, `Update recipe index`, sha);
  }
  return index.recipes;
}

export async function deleteRecipeFromGitHub(token: string, recipe: Recipe): Promise<string[]> {
  const path = `recipes/${recipe.id}.json`;
  const existing = await getFile(token, path);
  if (existing) {
    await deleteFile(token, path, `Delete recipe: ${recipe.title}`, existing.sha);
  }
  const { index, sha } = await loadIndex(token);
  index.recipes = index.recipes.filter((id) => id !== recipe.id);
  await putFile(token, 'recipes/index.json', `${JSON.stringify(index, null, 2)}\n`, `Remove ${recipe.title} from recipe index`, sha);
  return index.recipes;
}
