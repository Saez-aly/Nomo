// /foods/:id — one food: picture, kinds, why she likes it, recipe, links.
// [NOMO-SECURITY] All text renders as plain text; outside links open in a new tab
// with rel="noopener noreferrer" (the server allows only http/https).
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ExternalLink, Heart, Utensils } from 'lucide-react';
import { useDeleteFood, useFood } from '../../hooks/useFoods';
import { useFavoritesList } from '../../hooks/useFavorites';
import { COOKBOOK_KIND, FOOD_CLASSIFICATIONS, getChoice } from '../../config/nomo';
import { formatDateTime } from '../../lib/dates';
import { ApiError } from '../../lib/apiClient';
import DetailHeader from '../../components/records/DetailHeader';
import RecordImage, { linkHost } from '../../components/records/RecordImage';
import LinkedRecord from '../../components/records/LinkedRecord';
import StatusMessage from '../../components/ui/StatusMessage';
import notes from '../../components/notes/notes.module.css';
import styles from '../../components/records/records.module.css';
import ui from '../../components/ui/ui.module.css';

export default function FoodDetail() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { data: food, isLoading, isError, error, refetch } = useFood(id);
  const remove = useDeleteFood();
  // Favorites that point to this food (spec 15: a food can be added to Favorites).
  const inFavorites = useFavoritesList({ foodId: id }, !!food);
  const favorites = inFavorites.data?.pages.flatMap((p) => p.items) ?? [];

  const header = (
    <DetailHeader backTo="/foods" backLabel="Back to foods" record={food && {
      editTo: `/foods/${food.id}/edit`,
      deleteQuestion: 'Delete this food?',
      deleting: remove.isPending,
      deleteError: remove.error,
      onDelete: () => remove.mutate(food.id, { onSuccess: () => navigate('/foods', { replace: true }) }),
      extra: inFavorites.isSuccess && favorites.length === 0 ? (
        <Link to={`/favorites/new?fromFood=${encodeURIComponent(food.id)}`} className={`${ui.button} ${ui.secondary} ${ui.sm}`}>
          <Heart size={14} aria-hidden="true" /> Add to favorites
        </Link>
      ) : undefined,
    }} />
  );

  if (isLoading) return <div className={notes.page}>{header}<StatusMessage kind="loading" title="Loading food…" /></div>;
  if (isError || !food) {
    const gone = error instanceof ApiError && error.status === 404;
    return (
      <div className={notes.page}>
        {header}
        <StatusMessage kind="error" title={gone ? "This food doesn't exist or was deleted" : "Couldn't load this food"}
          hint={gone ? undefined : error?.message} onRetry={gone ? undefined : () => refetch()} />
      </div>
    );
  }

  const facts = ([
    ['Why she likes it', food.whyLikes],
    ['Why she doesn’t like it', food.whyDislikes],
    [food.classifications.includes(COOKBOOK_KIND) ? 'A key to her heart' : 'Preference', food.preferences],
    ['Inspo food', food.inspoFood],
    ['Where', food.place],
  ] as const).filter(([, v]) => v);
  const hasRecipe = food.ingredients.length > 0 || food.recipeSteps.length > 0 || !!food.recipeSourceUrl;

  return (
    <div className={notes.page}>
      {header}

      <article className={`${notes.card} ${notes.article}`}>
        {food.imageUrl && <RecordImage url={food.imageUrl} variant="hero" icon={Utensils} showSource />}

        <div className={notes.meta}>
          <span className={notes.typeBadge}><Utensils size={13} aria-hidden="true" />Food</span>
          <span>Added {formatDateTime(food.createdAt)}</span>
          {food.updatedAt !== food.createdAt && <span>· updated {formatDateTime(food.updatedAt)}</span>}
        </div>

        <h1 className={notes.articleTitle}>{food.name}</h1>

        {food.classifications.length > 0 && (
          <div className={styles.kinds}>
            {food.classifications.map((k) => (
              <Link key={k} to={`/foods?kind=${encodeURIComponent(k)}`} className={styles.kind}>{getChoice(FOOD_CLASSIFICATIONS, k).label}</Link>
            ))}
          </div>
        )}

        {food.orderPreferences.length > 0 && (
          <section className={notes.section} aria-labelledby="her-order">
            <h2 id="her-order" className={notes.sectionTitle}>Her order</h2>
            <div className={styles.orderChips}>
              {food.orderPreferences.map((p, i) => <span key={`${p}-${i}`} className={styles.orderChip}>{p}</span>)}
            </div>
          </section>
        )}

        {facts.length > 0 && (
          <dl className={styles.facts}>
            {facts.map(([label, value]) => (
              <div key={label} style={{ display: 'contents' }}>
                <dt className={styles.factLabel}>{label}</dt>
                <dd className={styles.factValue} style={{ margin: 0 }}>{value}</dd>
              </div>
            ))}
          </dl>
        )}

        {/* Kind "Wants to try": the post or video she saw it in (an outside link, so marked as one). */}
        {food.seenUrl && (
          <p className={styles.linkRow}>
            <ExternalLink size={15} aria-hidden="true" />
            <span>Where she saw it:</span>
            <a href={food.seenUrl} target="_blank" rel="noopener noreferrer" className={notes.detailLink}>
              {linkHost(food.seenUrl) || food.seenUrl}
            </a>
          </p>
        )}

        {hasRecipe && (
          <section className={styles.recipe} aria-labelledby="recipe">
            <h2 id="recipe" className={notes.sectionTitle}>Recipe</h2>
            {food.ingredients.length > 0 && (
              <>
                <h3 className={styles.factLabel} style={{ fontSize: 'var(--font-size-sm)' }}>Ingredients</h3>
                <ul className={styles.recipeList}>{food.ingredients.map((x, i) => <li key={i}>{x}</li>)}</ul>
              </>
            )}
            {food.recipeSteps.length > 0 && (
              <>
                <h3 className={styles.factLabel} style={{ fontSize: 'var(--font-size-sm)' }}>Steps</h3>
                <ol className={styles.recipeList}>{food.recipeSteps.map((x, i) => <li key={i}>{x}</li>)}</ol>
              </>
            )}
            {/* Spec 06.2: externally sourced information is clearly marked. */}
            {food.recipeSourceUrl && (
              <p className={styles.linkRow}>
                <ExternalLink size={15} aria-hidden="true" />
                <span>Outside recipe from</span>
                <a href={food.recipeSourceUrl} target="_blank" rel="noopener noreferrer" className={notes.detailLink}>
                  {linkHost(food.recipeSourceUrl) || food.recipeSourceUrl}
                </a>
              </p>
            )}
          </section>
        )}

        {(food.sourceNote || favorites.length > 0) && (
          <div className={notes.details}>
            {food.sourceNote && <LinkedRecord kind="note" link={food.sourceNote} />}
            {favorites.map((f) => (
              <p key={f.id} className={styles.linkRow}>
                <Heart size={15} aria-hidden="true" />
                <span>In favorites:</span>
                <Link to={`/favorites/${f.id}`} className={notes.detailLink}>{f.name}</Link>
              </p>
            ))}
          </div>
        )}
        {/* [NOMO-CHANGEPOINT] Phase 6: related reminders and events. Phase 8: photos and people. */}
      </article>
    </div>
  );
}
