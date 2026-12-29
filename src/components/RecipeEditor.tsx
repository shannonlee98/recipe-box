import { useMemo, useState, type FormEvent } from 'react';
import type { IngredientGroup, Recipe, RecipeLink } from '../types';
import { slugify, todayIsoDate } from '../lib/fields';

type Props = {
  recipe?: Recipe;
  existingIds: string[];
  busy: boolean;
  error: string;
  onCancel: () => void;
  onSave: (recipe: Recipe) => void;
};

function groupsToText(groups: IngredientGroup[]): string {
  return groups
    .map((group) => {
      const heading = group.name ? `## ${group.name}\n` : '';
      return `${heading}${group.items.join('\n')}`;
    })
    .join('\n\n');
}

function textToGroups(text: string): IngredientGroup[] {
  const groups: IngredientGroup[] = [];
  let current: IngredientGroup = { name: '', items: [] };
  for (const rawLine of text.split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;
    const heading = line.match(/^##\s+(.+)$/);
    if (heading) {
      if (current.items.length || current.name) groups.push(current);
      current = { name: heading[1].trim(), items: [] };
      continue;
    }
    current.items.push(line.replace(/^- /, ''));
  }
  if (current.items.length || current.name) groups.push(current);
  return groups.length ? groups : [{ name: '', items: [] }];
}

export function RecipeEditor({ recipe, existingIds, busy, error, onCancel, onSave }: Props) {
  const isNew = !recipe;
  const [title, setTitle] = useState(recipe?.title ?? '');
  const [tags, setTags] = useState(recipe?.tags.join(', ') ?? '');
  const [servings, setServings] = useState(recipe?.servings ?? '');
  const [prepTime, setPrepTime] = useState(recipe?.prepTime ?? '');
  const [cookTime, setCookTime] = useState(recipe?.cookTime ?? '');
  const [coolTime, setCoolTime] = useState(recipe?.coolTime ?? '');
  const [totalTime, setTotalTime] = useState(recipe?.totalTime ?? '');
  const [dateSaved, setDateSaved] = useState(recipe?.dateSaved ?? todayIsoDate());
  const [sourceUrl, setSourceUrl] = useState(recipe?.source?.url ?? '');
  const [sourceLabel, setSourceLabel] = useState(recipe?.source?.label ?? '');
  const [sourceDetail, setSourceDetail] = useState(recipe?.source?.detail ?? '');
  const [videoUrl, setVideoUrl] = useState(recipe?.video?.url ?? '');
  const [videoLabel, setVideoLabel] = useState(recipe?.video?.label ?? '');
  const [videoDetail, setVideoDetail] = useState(recipe?.video?.detail ?? '');
  const [ingredients, setIngredients] = useState(groupsToText(recipe?.ingredientGroups ?? [{ name: '', items: [] }]));
  const [steps, setSteps] = useState(recipe?.steps.join('\n') ?? '');
  const [notes, setNotes] = useState(recipe?.notes ?? '');

  const generatedId = useMemo(() => recipe?.id ?? slugify(title), [recipe?.id, title]);

  function linkOrNull(url: string, label: string, detail: string): RecipeLink | null {
    if (!url.trim() && !label.trim() && !detail.trim()) return null;
    return {
      url: url.trim(),
      label: label.trim() || url.trim(),
      detail: detail.trim(),
    };
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const id = generatedId;
    if (!id) return;
    if (isNew && existingIds.includes(id)) return;
    const next: Recipe = {
      id,
      title: title.trim(),
      dateSaved: dateSaved.trim(),
      tags: tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      servings: servings.trim(),
      prepTime: prepTime.trim(),
      cookTime: cookTime.trim(),
      coolTime: coolTime.trim(),
      totalTime: totalTime.trim(),
      source: linkOrNull(sourceUrl, sourceLabel, sourceDetail),
      video: linkOrNull(videoUrl, videoLabel, videoDetail),
      ingredientGroups: textToGroups(ingredients),
      steps: steps
        .split('\n')
        .map((step) => step.replace(/^\d+\.\s*/, '').trim())
        .filter(Boolean),
      notes: notes.trim(),
      historyMarkdown: recipe?.historyMarkdown ?? '',
      ...(recipe?.photo
        ? { photo: recipe.photo, photoWidth: recipe.photoWidth, photoHeight: recipe.photoHeight }
        : {}),
    };
    onSave(next);
  }

  return (
    <form className="editor" onSubmit={handleSubmit}>
      <h1>{isNew ? 'Add a recipe' : `Edit ${recipe.title}`}</h1>
      <label>
        Title
        <input value={title} onChange={(event) => setTitle(event.target.value)} required />
      </label>
      <label>
        Tags
        <input value={tags} onChange={(event) => setTags(event.target.value)} placeholder="bread, baking" />
      </label>
      <div className="editor-grid">
        <label>
          Servings
          <input value={servings} onChange={(event) => setServings(event.target.value)} />
        </label>
        <label>
          Date saved
          <input value={dateSaved} onChange={(event) => setDateSaved(event.target.value)} />
        </label>
        <label>
          Prep time
          <input value={prepTime} onChange={(event) => setPrepTime(event.target.value)} />
        </label>
        <label>
          Cook time
          <input value={cookTime} onChange={(event) => setCookTime(event.target.value)} />
        </label>
        <label>
          Cool time
          <input value={coolTime} onChange={(event) => setCoolTime(event.target.value)} />
        </label>
        <label>
          Total time
          <input value={totalTime} onChange={(event) => setTotalTime(event.target.value)} />
        </label>
      </div>
      <fieldset>
        <legend>Source</legend>
        <label>
          URL
          <input value={sourceUrl} onChange={(event) => setSourceUrl(event.target.value)} />
        </label>
        <label>
          Label
          <input value={sourceLabel} onChange={(event) => setSourceLabel(event.target.value)} />
        </label>
        <label>
          Detail
          <input value={sourceDetail} onChange={(event) => setSourceDetail(event.target.value)} />
        </label>
      </fieldset>
      <fieldset>
        <legend>Video</legend>
        <label>
          URL
          <input value={videoUrl} onChange={(event) => setVideoUrl(event.target.value)} />
        </label>
        <label>
          Label
          <input value={videoLabel} onChange={(event) => setVideoLabel(event.target.value)} />
        </label>
        <label>
          Detail
          <input value={videoDetail} onChange={(event) => setVideoDetail(event.target.value)} />
        </label>
      </fieldset>
      <label>
        Ingredients
        <textarea
          rows={10}
          value={ingredients}
          onChange={(event) => setIngredients(event.target.value)}
          placeholder={'## Filling\n1.8 kg apples (diced)\n\n## Topping\n1 cup flour (140g)'}
        />
      </label>
      <p className="hint">One ingredient per line. Start a group with ## Filling or ## Topping.</p>
      <label>
        Steps
        <textarea
          rows={10}
          value={steps}
          onChange={(event) => setSteps(event.target.value)}
          placeholder="One step per line"
        />
      </label>
      <label>
        Notes
        <textarea rows={4} value={notes} onChange={(event) => setNotes(event.target.value)} />
      </label>
      {isNew && existingIds.includes(generatedId) ? (
        <p className="form-error">A recipe with this title already exists.</p>
      ) : null}
      {error ? <p className="form-error">{error}</p> : null}
      <div className="modal-actions">
        <button type="button" className="button ghost" onClick={onCancel} disabled={busy}>
          Cancel
        </button>
        <button type="submit" className="button" disabled={busy || !title.trim()}>
          {busy ? 'Saving…' : 'Save recipe'}
        </button>
      </div>
    </form>
  );
}
