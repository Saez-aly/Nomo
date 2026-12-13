// /foods — every food (spec 06) with search and kind chips (spec 06.1) kept in
// the URL, and "Load more". (Foods have no tags: D-012.)
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Utensils, SearchX, MapPin } from 'lucide-react';
import { useFoodsList } from '../../hooks/useFoods';
import { FOOD_CLASSIFICATIONS, getChoice } from '../../config/nomo';
import RecordFilters, { type FilterChange } from '../../components/records/RecordFilters';
import RecordImage from '../../components/records/RecordImage';
import StatusMessage from '../../components/ui/StatusMessage';
import Button from '../../components/ui/Button';
import notes from '../../components/notes/notes.module.css';
import styles from '../../components/records/records.module.css';
import ui from '../../components/ui/ui.module.css';

export default function FoodsList() {
  const [params, setParams] = useSearchParams();
  const search = params.get('search') ?? '';
  const classification = params.get('kind') ?? '';
  const filtered = !!(search || classification);

  const { data, isLoading, isError, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage, isPlaceholderData } =
    useFoodsList({ search, classification });
  const foods = data?.pages.flatMap((p) => p.items) ?? [];
  const total = data?.pages[0]?.total ?? 0;

  function setFilters(next: FilterChange) {
    const p = new URLSearchParams(params);
    const map: Record<string, string | undefined> = { search: next.search, kind: next.choice };
    for (const [k, v] of Object.entries(map)) if (v !== undefined) (v ? p.set(k, v) : p.delete(k));
    setParams(p, { replace: true }); // filter changes don't pile up in Back history
  }

  return (
    <div className={notes.page}>
      <header className={notes.pageHeader}>
        <div>
          <h1 className={notes.pageTitle}>Foods</h1>
          {!isLoading && !isError && (
            <p className={notes.pageSub}>{filtered ? `${total} matching` : `${total} ${total === 1 ? 'food' : 'foods'}`}</p>
          )}
        </div>
        <Link to="/foods/new" className={`${ui.button} ${ui.primary}`}>
          <Plus size={16} aria-hidden="true" /> Add food
        </Link>
      </header>

      <RecordFilters searchLabel="Search foods" search={search} choices={FOOD_CLASSIFICATIONS}
        choicesLabel="Filter by kind" choice={classification} tag="" onChange={setFilters} />

      {isLoading ? (
        <StatusMessage kind="loading" title="Loading foods…" />
      ) : isError ? (
        <StatusMessage kind="error" title="Couldn't load foods" hint={error.message} onRetry={() => refetch()} />
      ) : foods.length === 0 ? (
        <div className={notes.card}>
          {filtered ? (
            <>
              <StatusMessage kind="empty" icon={SearchX} title="No foods match" hint="Try another word or kind." />
              <div className={notes.loadMore}><Button size="sm" onClick={() => setParams({}, { replace: true })}>Clear filters</Button></div>
            </>
          ) : (
            <>
              <StatusMessage kind="empty" icon={Utensils} title="No foods yet"
                hint="Save the foods she craves, loves, wants to try — or can't stand." />
              <div className={notes.loadMore}><Link to="/foods/new" className={`${ui.button} ${ui.primary}`}>Add the first food</Link></div>
            </>
          )}
        </div>
      ) : (
        <>
          <ul className={notes.list} aria-busy={isPlaceholderData || undefined} style={{ opacity: isPlaceholderData ? 0.6 : 1 }}>
            {foods.map((f) => (
              <li key={f.id}>
                <article className={`${notes.card} ${styles.foodCard}`}>
                  <RecordImage url={f.imageUrl} variant="thumb" icon={Utensils} />
                  <div className={styles.foodCardBody}>
                    <Link to={`/foods/${f.id}`} className={notes.cardLink}>
                      <h2 className={notes.cardTitle}>{f.name}</h2>
                    </Link>
                    {f.classifications.length > 0 && (
                      <div className={styles.kinds}>
                        {f.classifications.map((k) => <span key={k} className={styles.kind}>{getChoice(FOOD_CLASSIFICATIONS, k).label}</span>)}
                      </div>
                    )}
                    {f.orderPreferences.length > 0 && (
                      <div className={styles.orderChips}>
                        {f.orderPreferences.map((p, i) => <span key={`${p}-${i}`} className={styles.orderChip}>{p}</span>)}
                      </div>
                    )}
                    {(f.whyLikes || f.whyDislikes || f.preferences) && <p className={notes.cardBody}>{f.whyLikes || f.whyDislikes || f.preferences}</p>}
                    {f.place && <span className={notes.meta}><span className={notes.metaItem}><MapPin size={13} aria-hidden="true" />{f.place}</span></span>}
                  </div>
                </article>
              </li>
            ))}
          </ul>
          {hasNextPage && (
            <div className={notes.loadMore}><Button onClick={() => fetchNextPage()} loading={isFetchingNextPage}>Load more</Button></div>
          )}
        </>
      )}
    </div>
  );
}
