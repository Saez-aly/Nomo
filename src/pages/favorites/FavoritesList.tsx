// /favorites — her visual preference library (spec 07): picture grid with search,
// category chips and tag filter kept in the URL, and "Load more".
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Heart, SearchX } from 'lucide-react';
import { useFavoritesList } from '../../hooks/useFavorites';
import { FAVORITE_CATEGORIES, getChoice } from '../../config/nomo';
import RecordFilters, { type FilterChange } from '../../components/records/RecordFilters';
import RecordImage from '../../components/records/RecordImage';
import StatusMessage from '../../components/ui/StatusMessage';
import Button from '../../components/ui/Button';
import notes from '../../components/notes/notes.module.css';
import styles from '../../components/records/records.module.css';
import ui from '../../components/ui/ui.module.css';

export default function FavoritesList() {
  const [params, setParams] = useSearchParams();
  const search = params.get('search') ?? '';
  const category = params.get('category') ?? '';
  const tag = params.get('tag') ?? '';
  const filtered = !!(search || category || tag);

  const { data, isLoading, isError, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage, isPlaceholderData } =
    useFavoritesList({ search, category, tag });
  const favorites = data?.pages.flatMap((p) => p.items) ?? [];
  const total = data?.pages[0]?.total ?? 0;

  function setFilters(next: FilterChange) {
    const p = new URLSearchParams(params);
    const map: Record<string, string | undefined> = { search: next.search, category: next.choice, tag: next.tag };
    for (const [k, v] of Object.entries(map)) if (v !== undefined) (v ? p.set(k, v) : p.delete(k));
    setParams(p, { replace: true });
  }

  // "+ Add" starts in the category being viewed.
  const newHref = category ? `/favorites/new?category=${encodeURIComponent(category)}` : '/favorites/new';

  return (
    <div className={notes.page} style={{ maxWidth: 1040 }}>
      <header className={notes.pageHeader}>
        <div>
          <h1 className={notes.pageTitle}>Her favorites</h1>
          {!isLoading && !isError && (
            <p className={notes.pageSub}>{filtered ? `${total} matching` : `${total} ${total === 1 ? 'favorite' : 'favorites'}`}</p>
          )}
        </div>
        <Link to={newHref} className={`${ui.button} ${ui.primary}`}>
          <Plus size={16} aria-hidden="true" /> Add favorite
        </Link>
      </header>

      <RecordFilters searchLabel="Search favorites" search={search} choices={FAVORITE_CATEGORIES}
        choicesLabel="Filter by category" choice={category} tag={tag} onChange={setFilters} />

      {isLoading ? (
        <StatusMessage kind="loading" title="Loading favorites…" />
      ) : isError ? (
        <StatusMessage kind="error" title="Couldn't load favorites" hint={error.message} onRetry={() => refetch()} />
      ) : favorites.length === 0 ? (
        <div className={notes.card}>
          {filtered ? (
            <>
              <StatusMessage kind="empty" icon={SearchX} title="No favorites match" hint="Try another word, category or tag." />
              <div className={notes.loadMore}><Button size="sm" onClick={() => setParams({}, { replace: true })}>Clear filters</Button></div>
            </>
          ) : (
            <>
              <StatusMessage kind="empty" icon={Heart} title="No favorites yet"
                hint="Her flowers, colours, songs, places — everything she loves, in one place." />
              <div className={notes.loadMore}><Link to={newHref} className={`${ui.button} ${ui.primary}`}>Add the first favorite</Link></div>
            </>
          )}
        </div>
      ) : (
        <>
          <ul className={styles.grid} aria-busy={isPlaceholderData || undefined} style={{ opacity: isPlaceholderData ? 0.6 : 1 }}>
            {favorites.map((f) => {
              const cat = getChoice(FAVORITE_CATEGORIES, f.category);
              const Icon = cat.icon ?? Heart;
              return (
                <li key={f.id}>
                  <article className={`${notes.card} ${styles.tile}`}>
                    <RecordImage url={f.imageUrl} variant="tile" icon={Icon} />
                    <div className={styles.tileBody}>
                      <span className={notes.typeBadge}><Icon size={12} aria-hidden="true" />{cat.label}</span>
                      <Link to={`/favorites/${f.id}`} className={notes.cardLink}>
                        <h2 className={styles.tileName}>{f.name}</h2>
                      </Link>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
          {hasNextPage && (
            <div className={notes.loadMore}><Button onClick={() => fetchNextPage()} loading={isFetchingNextPage}>Load more</Button></div>
          )}
        </>
      )}
    </div>
  );
}
