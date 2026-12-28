import { useEffect, useMemo, useRef, useState } from 'react';
import { ClockIcon, HeartIcon, LockIcon, SearchIcon, TagIcon } from './components/CafeIcons';
import { ConfirmDialog } from './components/ConfirmDialog';
import { OwnerSignIn } from './components/OwnerSignIn';
import { RecipeDetail } from './components/RecipeDetail';
import { RecipeEditor } from './components/RecipeEditor';
import { assetUrl, recipeArtSrc, recipeBlurb } from './lib/art';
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

function timeBadges(recipe: Recipe) {
  const badges: { label: string; value: string }[] = [];
  if (isPresent(recipe.prepTime)) badges.push({ label: 'Prep', value: recipe.prepTime });
  if (isPresent(recipe.cookTime)) badges.push({ label: 'Cook', value: recipe.cookTime });
  if (badges.length === 0 && isPresent(recipe.totalTime)) badges.push({ label: 'Total', value: recipe.totalTime });
  return badges;
}

export default function App() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [route, setRoute] = useState<Route>(parseRoute);
  const [ownerToken, setOwnerToken] = useState<string | null>(null);
  const [signInOpen, setSignInOpen] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [busy, setBusy] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Recipe | null>(null);
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onHash = () => setRoute(parseRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (route.name !== 'home') setFilterOpen(false);
  }, [route.name]);

  useEffect(() => {
    if (!filterOpen) return;
    function onPointer(event: MouseEvent) {
      if (!filterRef.current?.contains(event.target as Node)) setFilterOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setFilterOpen(false);
    }
    window.addEventListener('mousedown', onPointer);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onPointer);
      window.removeEventListener('keydown', onKey);
    };
  }, [filterOpen]);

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

  const tags = useMemo(() => {
    const featured = ['bread', 'baking', 'dessert', 'oats'];
    const all = collectTags(recipes);
    return [...featured.filter((tag) => all.includes(tag)), ...all.filter((tag) => !featured.includes(tag))];
  }, [recipes]);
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
      <header className={route.name === 'home' ? 'cafe-header' : 'cafe-header cafe-header-compact'}>
        <a className="brand" href="#/" onClick={() => go('/')}>
          <img className="brand-mascot" src={assetUrl('art/bunnies.png')} alt="" />
          <strong>Bunny Bistro</strong>
        </a>
        {route.name === 'home' ? (
          <div className="header-tools">
            <label className="search">
              <span className="sr-only">Search recipes</span>
              <SearchIcon className="search-icon" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search recipes..."
              />
            </label>
            <div className="filter-wrap" ref={filterRef}>
              <button
                type="button"
                className={selectedTags.length ? 'filter-button active' : 'filter-button'}
                aria-expanded={filterOpen}
                aria-controls="recipe-filter-drawer"
                aria-label={selectedTags.length ? `Filter, ${selectedTags.length} selected` : 'Filter'}
                onClick={() => setFilterOpen((open) => !open)}
              >
                Filter <span aria-hidden="true">▾</span>
                {selectedTags.length ? <span className="filter-badge">{selectedTags.length}</span> : null}
              </button>
              {filterOpen ? (
                <div className="filter-popover" id="recipe-filter-drawer" role="dialog" aria-label="Filter recipes">
                  <div className="filter-popover-head">
                    <strong>Filter by tag</strong>
                    <button type="button" className="text-button" onClick={() => setSelectedTags([])}>
                      Clear
                    </button>
                  </div>
                  <div className="tag-filters" aria-label="Filter by tag">
                    <button
                      type="button"
                      className={selectedTags.length === 0 ? 'tag-pill active' : 'tag-pill'}
                      onClick={() => setSelectedTags([])}
                    >
                      <TagIcon tag="all" className="tag-icon" />
                      All
                    </button>
                    {tags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        className={selectedTags.includes(tag) ? 'tag-pill active' : 'tag-pill'}
                        onClick={() => toggleTag(tag)}
                      >
                        <TagIcon tag={tag} className="tag-icon" />
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </header>

      {route.name === 'home' && selectedTags.length > 0 ? (
        <div className="active-filters" aria-label="Active filters">
          {selectedTags.map((tag) => (
            <button key={tag} type="button" className="active-filter-chip" onClick={() => toggleTag(tag)}>
              {tag}
              <span aria-hidden="true">×</span>
              <span className="sr-only">Remove {tag} filter</span>
            </button>
          ))}
        </div>
      ) : null}

      <main>
        {status === 'loading' ? <p className="status">Warming up the oven…</p> : null}
        {status === 'error' ? <p className="status error">{error}</p> : null}

        {status === 'ready' && route.name === 'home' ? (
          <section>
            {visible.length === 0 ? <p className="status">No recipes match that search.</p> : null}
            <ul className="recipe-grid">
              {visible.map((recipe) => (
                <li key={recipe.id}>
                  <a className="recipe-card" href={`#/recipe/${recipe.id}`}>
                    <div className="recipe-card-copy">
                      <h2>{recipe.title}</h2>
                      <p className="recipe-blurb">
                        <HeartIcon className="blurb-heart" />
                        <span>{recipeBlurb(recipe.id, recipe.notes, recipe.tags)}</span>
                      </p>
                      <div className="time-badges">
                        {timeBadges(recipe).map((badge) => (
                          <span className="time-badge" key={badge.label}>
                            <ClockIcon className="clock-icon" />
                            {badge.label} {badge.value}
                          </span>
                        ))}
                      </div>
                    </div>
                    <img className="recipe-art" src={recipeArtSrc(recipe.id)} alt="" />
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

      <footer className="cafe-footer">
        <img className="footer-cup" src={assetUrl('art/latte-cup.png')} alt="" />
        <div className="footer-divider" aria-hidden="true">
          <span className="footer-wave" />
          <HeartIcon className="footer-heart" />
          <span className="footer-wave" />
        </div>
        <img className="footer-flowers" src={assetUrl('art/potted-flowers.png')} alt="" />
        <div className="footer-owner">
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
            <button type="button" className="owner-link" onClick={() => setSignInOpen(true)}>
              <LockIcon className="lock-icon" />
              Owner
            </button>
          )}
        </div>
      </footer>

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
