// /favorites/:id — one favorite: picture (labelled with its site), category,
// why she likes it, preferences, dislikes, links to its note and food.
// [NOMO-SECURITY] All text renders as plain text.
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useDeleteFavorite, useFavorite } from '../../hooks/useFavorites';
import { FAVORITE_CATEGORIES, getChoice } from '../../config/nomo';
import { formatDateTime } from '../../lib/dates';
import { ApiError } from '../../lib/apiClient';
import DetailHeader from '../../components/records/DetailHeader';
import RecordImage from '../../components/records/RecordImage';
import LinkedRecord from '../../components/records/LinkedRecord';
import StatusMessage from '../../components/ui/StatusMessage';
import notes from '../../components/notes/notes.module.css';
import styles from '../../components/records/records.module.css';

export default function FavoriteDetail() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { data: fav, isLoading, isError, error, refetch } = useFavorite(id);
  const remove = useDeleteFavorite();

  const header = (
    <DetailHeader backTo="/favorites" backLabel="Back to favorites" record={fav && {
      editTo: `/favorites/${fav.id}/edit`,
      deleteQuestion: 'Delete this favorite?',
      deleting: remove.isPending,
      deleteError: remove.error,
      onDelete: () => remove.mutate(fav.id, { onSuccess: () => navigate('/favorites', { replace: true }) }),
    }} />
  );

  if (isLoading) return <div className={notes.page}>{header}<StatusMessage kind="loading" title="Loading favorite…" /></div>;
  if (isError || !fav) {
    const gone = error instanceof ApiError && error.status === 404;
    return (
      <div className={notes.page}>
        {header}
        <StatusMessage kind="error" title={gone ? "This favorite doesn't exist or was deleted" : "Couldn't load this favorite"}
          hint={gone ? undefined : error?.message} onRetry={gone ? undefined : () => refetch()} />
      </div>
    );
  }

  const cat = getChoice(FAVORITE_CATEGORIES, fav.category);
  const Icon = cat.icon ?? Heart;
  const facts = ([
    ['Why she likes it', fav.whyLikes],
    ['Preferences', fav.preferences],
    ['Dislikes', fav.dislikes],
  ] as const).filter(([, v]) => v);

  return (
    <div className={notes.page}>
      {header}

      <article className={`${notes.card} ${notes.article}`}>
        {fav.imageUrl && <RecordImage url={fav.imageUrl} variant="hero" icon={Icon} showSource />}

        <div className={notes.meta}>
          <Link to={`/favorites?category=${encodeURIComponent(fav.category)}`} className={notes.typeBadge}>
            <Icon size={13} aria-hidden="true" />{cat.label}
          </Link>
          <span>Added {formatDateTime(fav.createdAt)}</span>
          {fav.updatedAt !== fav.createdAt && <span>· updated {formatDateTime(fav.updatedAt)}</span>}
        </div>

        <h1 className={notes.articleTitle}>{fav.name}</h1>
        {fav.description && <p className={notes.articleBody}>{fav.description}</p>}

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

        {fav.tags.length > 0 && (
          <div className={notes.tags}>
            {fav.tags.map((t) => <Link key={t} to={`/favorites?tag=${encodeURIComponent(t)}`} className={notes.tag}>#{t}</Link>)}
          </div>
        )}

        {(fav.sourceNote || fav.food) && (
          <div className={notes.details}>
            {fav.food && <LinkedRecord kind="food" link={fav.food} />}
            {fav.sourceNote && <LinkedRecord kind="note" link={fav.sourceNote} />}
          </div>
        )}
        {/* [NOMO-CHANGEPOINT] Phase 8: photos and people. Phase 10: more related records. */}
      </article>
    </div>
  );
}
