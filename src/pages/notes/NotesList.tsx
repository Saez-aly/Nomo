// /notes — all entries (replies never appear here), with search, type and tag
// filters kept in the URL, and "Load more".
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Plus, FileText, SearchX, Utensils, Heart } from 'lucide-react';
import { useNotesList } from '../../hooks/useNotes';
import NoteFilters from '../../components/notes/NoteFilters';
import NoteCard from '../../components/notes/NoteCard';
import StatusMessage from '../../components/ui/StatusMessage';
import Button from '../../components/ui/Button';
import styles from '../../components/notes/notes.module.css';
import ui from '../../components/ui/ui.module.css';
import records from '../../components/records/records.module.css';

export default function NotesList() {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  // The mobile Search tab sends { focusSearch: true }; location.key changes on every tap.
  const focusKey = (location.state as { focusSearch?: boolean } | null)?.focusSearch ? location.key : undefined;
  const search = params.get('search') ?? '';
  const typeKey = params.get('type') ?? '';
  const tag = params.get('tag') ?? '';
  const filtered = !!(search || typeKey || tag);

  const { data, isLoading, isError, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage, isPlaceholderData } =
    useNotesList({ search, typeKey, tag });

  const notes = data?.pages.flatMap((p) => p.items) ?? [];
  const total = data?.pages[0]?.total ?? 0;

  function setFilters(next: { search?: string; type?: string; tag?: string }) {
    const p = new URLSearchParams(params);
    for (const [k, v] of Object.entries(next)) (v ? p.set(k, v) : p.delete(k));
    setParams(p, { replace: true }); // filter changes don't pile up in Back history
  }

  // Spec 10.3: add actions inside Notes. Add food / Add favorite open the SAME
  // forms as the Foods and Favorites pages, so there is one record type each.
  // [NOMO-CHANGEPOINT] Phases 5–8: Add Gift / Event / Photo join here.
  const newHref = typeKey ? `/notes/new?type=${encodeURIComponent(typeKey)}` : '/notes/new';

  return (
    <div className={styles.page}>
      <header className={`${styles.pageHeader} ${records.headerWrap}`}>
        <div>
          <h1 className={styles.pageTitle}>Notes</h1>
          {!isLoading && !isError && (
            <p className={styles.pageSub}>
              {filtered ? `${total} matching` : `${total} ${total === 1 ? 'entry' : 'entries'}`}
            </p>
          )}
        </div>
        <div className={records.headerActions}>
          <Link to="/foods/new" className={`${ui.button} ${ui.secondary}`}>
            <Utensils size={16} aria-hidden="true" /> Add food
          </Link>
          <Link to="/favorites/new" className={`${ui.button} ${ui.secondary}`}>
            <Heart size={16} aria-hidden="true" /> Add favorite
          </Link>
          <Link to={newHref} className={`${ui.button} ${ui.primary}`}>
            <Plus size={16} aria-hidden="true" /> New entry
          </Link>
        </div>
      </header>

      <NoteFilters search={search} typeKey={typeKey} tag={tag} onChange={setFilters} focusKey={focusKey} />

      {isLoading ? (
        <StatusMessage kind="loading" title="Loading notes…" />
      ) : isError ? (
        <StatusMessage kind="error" title="Couldn't load notes" hint={error.message} onRetry={() => refetch()} />
      ) : notes.length === 0 ? (
        filtered ? (
          <div className={styles.card}>
            <StatusMessage kind="empty" icon={SearchX} title="No notes match" hint="Try another word, type or tag." />
            <div className={styles.loadMore}>
              <Button size="sm" onClick={() => setParams({}, { replace: true })}>Clear filters</Button>
            </div>
          </div>
        ) : (
          <div className={styles.card}>
            <StatusMessage kind="empty" icon={FileText} title="No notes yet"
              hint="Write down something worth remembering — a craving, a gift idea, a date." />
            <div className={styles.loadMore}>
              <Link to="/notes/new" className={`${ui.button} ${ui.primary}`}>Write your first note</Link>
            </div>
          </div>
        )
      ) : (
        <>
          <ul className={styles.list} aria-busy={isPlaceholderData || undefined} style={{ opacity: isPlaceholderData ? 0.6 : 1 }}>
            {notes.map((n) => (
              <li key={n.id}><NoteCard note={n} onTag={(t) => setFilters({ tag: t })} /></li>
            ))}
          </ul>
          {hasNextPage && (
            <div className={styles.loadMore}>
              <Button onClick={() => fetchNextPage()} loading={isFetchingNextPage}>Load more</Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
