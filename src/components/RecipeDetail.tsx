import { useState } from 'react';
import type { Recipe, RecipeLink } from '../types';
import { recipeBlurb, recipeDetailSrc } from '../lib/art';
import { isPresent } from '../lib/fields';
import { renderHistoryMarkdown } from '../lib/markdown';
import { ClockIcon, HeartIcon } from './CafeIcons';

type Props = {
  recipe: Recipe;
  owner: boolean;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

function LinkRow({ label, link }: { label: string; link: RecipeLink }) {
  const text = link.label && !/^https?:\/\//.test(link.label) ? link.label : link.detail || link.label || link.url;
  return (
    <p className="link-row">
      <span>{label}</span>
      {link.url ? (
        <a href={link.url} target="_blank" rel="noreferrer">
          {text}
        </a>
      ) : (
        <span>{text}</span>
      )}
      {link.detail && text !== link.detail ? <em>{link.detail}</em> : null}
    </p>
  );
}

export function RecipeDetail({ recipe, owner, onBack, onEdit, onDelete }: Props) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const meta = [
    isPresent(recipe.servings) ? { label: 'Servings', value: recipe.servings } : null,
    isPresent(recipe.prepTime) ? { label: 'Prep', value: recipe.prepTime } : null,
    isPresent(recipe.cookTime) ? { label: 'Cook', value: recipe.cookTime } : null,
    isPresent(recipe.coolTime) ? { label: 'Cool', value: recipe.coolTime } : null,
    isPresent(recipe.totalTime) ? { label: 'Total', value: recipe.totalTime } : null,
    isPresent(recipe.dateSaved) ? { label: 'Saved', value: recipe.dateSaved } : null,
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <article className="recipe-detail">
      <button type="button" className="text-button" onClick={onBack}>
        ← All recipes
      </button>
      <header className="detail-header">
        <div className="detail-title-block">
          <h1>{recipe.title}</h1>
          <p className="recipe-blurb">
            <HeartIcon className="blurb-heart" />
            <span>{recipeBlurb(recipe.id, recipe.notes, recipe.tags)}</span>
          </p>
        </div>
        {recipe.photo ? (
          <img
            className="detail-photo"
            src={recipeDetailSrc(recipe)}
            alt={recipe.title}
            width={recipe.photoWidth}
            height={recipe.photoHeight}
          />
        ) : (
          <img className="detail-art" src={recipeDetailSrc(recipe)} alt="" />
        )}
        {owner ? (
          <div className="owner-actions">
            <button type="button" className="button" onClick={onEdit}>
              Edit
            </button>
            <button type="button" className="button danger" onClick={onDelete}>
              Delete
            </button>
          </div>
        ) : null}
      </header>
      {meta.length ? (
        <dl className="meta-grid">
          {meta.map((item) => (
            <div key={item.label}>
              <dt>
                {item.label === 'Prep' || item.label === 'Cook' || item.label === 'Cool' || item.label === 'Total' ? (
                  <ClockIcon className="clock-icon" />
                ) : null}
                {item.label}
              </dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {recipe.tags.length ? (
        <ul className="tag-row">
          {recipe.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      ) : null}
      {recipe.source ? <LinkRow label="Source" link={recipe.source} /> : null}
      {recipe.video ? <LinkRow label="Video" link={recipe.video} /> : null}

      <section>
        <h2>Ingredients</h2>
        {recipe.ingredientGroups.map((group, groupIndex) => (
          <div key={`${group.name}-${groupIndex}`} className="ingredient-group">
            {group.name ? <h3>{group.name}</h3> : null}
            <ul className="ingredient-list">
              {group.items.map((item) => {
                const key = `${groupIndex}-${item}`;
                return (
                  <li key={key}>
                    <label>
                      <input
                        type="checkbox"
                        checked={Boolean(checked[key])}
                        onChange={() => setChecked((current) => ({ ...current, [key]: !current[key] }))}
                      />
                      <span className={checked[key] ? 'checked' : ''}>{item}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </section>

      <section>
        <h2>Steps</h2>
        <ol className="step-list">
          {recipe.steps.map((step, index) => (
            <li key={`${index}-${step}`}>{step}</li>
          ))}
        </ol>
      </section>

      {isPresent(recipe.notes) ? (
        <section>
          <h2>Notes</h2>
          <p className="notes">{recipe.notes}</p>
        </section>
      ) : null}

      {recipe.historyMarkdown.trim() ? (
        <details className="history">
          <summary>History</summary>
          <div
            className="history-body"
            dangerouslySetInnerHTML={{ __html: renderHistoryMarkdown(recipe.historyMarkdown) }}
          />
        </details>
      ) : null}
    </article>
  );
}
