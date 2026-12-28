import { useEffect, useMemo, useState } from 'react';
import { ConfirmDialog } from './components/ConfirmDialog';
import { OwnerSignIn } from './components/OwnerSignIn';
import { RecipeDetail } from './components/RecipeDetail';
import { RecipeEditor } from './components/RecipeEditor';
import { isPresent } from './lib/fields';
import { deleteRecipeFromGitHub, saveRecipeToGitHub, verifyOwnerToken } from './lib/github';
import { appendEditHistory, createHistory } from './lib/history';
import { loadRecipes } from './lib/loadRecipes';
import { collectTags, filterRecipes } from './lib/search';
import { clearToken, loadToken, markOverlayDeleted, upsertOverlayRecipe } from './lib/storage';
import type { Recipe } from './types';

type Route =
  | { name: 'home' }
  | { name: 'recipe'; id: string }
  | { name: 'edit'; id: string }
  | { name: 'new' };

function parseRoute(): Route {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  if (hash === '/new') return { name: 'new' };
  const edit = hash.match(/^\/recipe\/([^/]+)\/edit$/);
  if (edit) return { name: 'edit', id: decodeURIComponent(edit[1]) };
  const detail = hash.match(/^\/recipe\/([^/]+)$/);
  if (detail) return { name: 'recipe', id: decodeURIComponent(detail[1]) };
  return { name: 'home' };
}

function go(path: string) {
  window.location.hash = path;
}

export default function App() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [route, setRoute] = useState<Route>(parseRoute);
  const [ownerToken, setOwnerToken] = useState<string | null>(null);
  const [signInOpen, setSignInOpen] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [busy, setBusy] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Recipe | null>(null);

  useEffect(() => {
    const onHash = () => setRoute(parseRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function boot() {
      try {
        const token = loadToken();
        if (token) {
          try {
            await verifyOwnerToken(token);
            if (!cancelled) setOwnerToken(token);
          } catch {
            clearToken();
          }
        }
        const loaded = await loadRecipes();
        if (!cancelled) {
          setRecipes(loaded);
          setStatus('ready');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Could not load recipes.');
          setStatus('error');
        }
      }
    }
    void boot();
    return () => {
      cancelled = true;
    };
  }, []);

  const tags = useMemo(() => collectTags(recipes), [recipes]);
  const visible = useMemo(() => filterRecipes(recipes, query, selectedTags), [recipes, query, selectedTags]);
  const current = route.name === 'recipe' || route.name === 'edit' ? recipes.find((recipe) => recipe.id === route.id) : undefined;
  const owner = Boolean(ownerToken);

  function toggleTag(tag: string) {
    setSelectedTags((currentTags) =>
      currentTags.includes(tag) ? currentTags.filter((item) => item !== tag) : [...currentTags, tag],
    );
  }

  async function handleSave(next: Recipe, previous?: Recipe) {
    if (!ownerToken) return;
    setBusy(true);
    setSaveError('');
    try {
      const recipe = previous
        ? appendEditHistory(previous, next)
        : { ...next, historyMarkdown: next.historyMarkdown || createHistory(next) };
      const index = await saveRecipeToGitHub(ownerToken, recipe, !previous);
      upsertOverlayRecipe(recipe, index);
      setRecipes((currentRecipes) => {
        const without = currentRecipes.filter((item) => item.id !== recipe.id);
        return [recipe, ...without];
      });
      go(`/recipe/${recipe.id}`);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not save this recipe.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!ownerToken || !pendingDelete) return;
    setBusy(true);
    try {
      const index = await deleteRecipeFromGitHub(ownerToken, pendingDelete);
      markOverlayDeleted(pendingDelete.id, index);
      setRecipes((currentRecipes) => currentRecipes.filter((recipe) => recipe.id !== pendingDelete.id));
      setPendingDelete(null);
      go('/');
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not delete this recipe.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#/" onClick={() => go('/')}>
          <span className="brand-mark" aria-hidden="true">
            ⌂
          </span>
          <span>
            <strong>Shannon's Recipe Box</strong>
            <small>Home cooking, saved properly</small>
          </span>
        </a>
        <div className="topbar-actions">
          {owner ? (
            <>
              <span className="owner-pill">Owner mode</span>
              <button type="button" className="button" onClick={() => go('/new')}>
                Add recipe
              </button>
              <button
                type="button"
                className="button ghost"
                onClick={() => {
                  clearToken();
                  setOwnerToken(null);
                }}
              >
                Sign out
              </button>
            </>
          ) : (
            <button type="button" className="button ghost" onClick={() => setSignInOpen(true)}>
              Owner Sign-In
            </button>
          )}
        </div>
      </header>

      <main>
        {status === 'loading' ? <p className="status">Loading recipes…</p> : null}
        {status === 'error' ? <p className="status error">{error}</p> : null}

        {status === 'ready' && route.name === 'home' ? (
          <section>
            <div className="hero">
              <h1>Recipes worth keeping</h1>
              <p>Search by title, ingredient, or tag. Open a card and cook from your phone.</p>
            </div>
            <label className="search">
              <span className="sr-only">Search recipes</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search title, ingredient, or tag"
              />
            </label>
            <div className="tag-filters" aria-label="Filter by tag">
              {tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={selectedTags.includes(tag) ? 'tag-pill active' : 'tag-pill'}
                  onClick={() => toggleTag(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
            {visible.length === 0 ? <p className="status">No recipes match that search.</p> : null}
            <ul className="recipe-grid">
              {visible.map((recipe) => (
                <li key={recipe.id}>
                  <a className="recipe-card" href={`#/recipe/${recipe.id}`}>
                    <h2>{recipe.title}</h2>
                    <p>
                      {[
                        isPresent(recipe.totalTime) ? recipe.totalTime : null,
                        isPresent(recipe.cookTime) && !isPresent(recipe.totalTime) ? `Cook ${recipe.cookTime}` : null,
                        isPresent(recipe.servings)
                          ? /^\d+$/.test(recipe.servings)
                            ? `Serves ${recipe.servings}`
                            : recipe.servings
                          : null,
                      ]
                        .filter(Boolean)
                        .join(' · ') || recipe.tags.slice(0, 3).join(' · ')}
                    </p>
                    <ul className="tag-row">
                      {recipe.tags.map((tag) => (
                        <li key={tag}>{tag}</li>
                      ))}
                    </ul>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {status === 'ready' && route.name === 'recipe' && current ? (
          <RecipeDetail
            recipe={current}
            owner={owner}
            onBack={() => go('/')}
            onEdit={() => go(`/recipe/${current.id}/edit`)}
            onDelete={() => setPendingDelete(current)}
          />
        ) : null}

        {status === 'ready' && route.name === 'recipe' && !current ? (
          <p className="status">That recipe is not in the box.</p>
        ) : null}

        {status === 'ready' && (route.name === 'edit' || route.name === 'new') ? (
          owner ? (
            route.name === 'edit' && !current ? (
              <p className="status">That recipe is not in the box.</p>
            ) : (
              <RecipeEditor
                recipe={route.name === 'edit' ? current : undefined}
                existingIds={recipes.map((recipe) => recipe.id)}
                busy={busy}
                error={saveError}
                onCancel={() => go(current ? `/recipe/${current.id}` : '/')}
                onSave={(recipe) => void handleSave(recipe, route.name === 'edit' ? current : undefined)}
              />
            )
          ) : (
            <p className="status">Owner sign-in is required to edit recipes.</p>
          )
        ) : null}
      </main>

      {signInOpen ? (
        <OwnerSignIn
          onClose={() => setSignInOpen(false)}
          onSignedIn={(token) => {
            setOwnerToken(token);
            setSignInOpen(false);
            void loadRecipes().then(setRecipes);
          }}
        />
      ) : null}

      {pendingDelete ? (
        <ConfirmDialog
          title={`Delete ${pendingDelete.title}?`}
          body="This removes the recipe from the box and commits the deletion to GitHub. This cannot be undone from the app."
          confirmLabel="Delete recipe"
          busy={busy}
          onCancel={() => setPendingDelete(null)}
          onConfirm={() => void handleDelete()}
        />
      ) : null}
    </div>
  );
}
