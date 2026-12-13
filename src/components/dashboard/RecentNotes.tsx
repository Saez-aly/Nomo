// Recent Notes (spec 05.1): title, type, date, link to the note. Never the body.
// Real data from /api/notes, newest activity first. Refreshes by itself after
// any note change (all notes queries share the 'notes' key).
// [NOMO-TODO] Phase 3C: show the first image as a thumbnail when a note has one.
import { Link } from 'react-router-dom';
import { ArrowRight, FileText } from 'lucide-react';
import { useRecentNotes } from '../../hooks/useNotes';
import { RECENT_NOTES_LIMIT, getNoteType } from '../../config/nomo';
import { timeAgo } from '../../lib/dates';
import StatusMessage from '../ui/StatusMessage';
import styles from './widgets.module.css';

export default function RecentNotes() {
  const { data: notes, isLoading, isError, error, refetch } = useRecentNotes(RECENT_NOTES_LIMIT);

  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>
          <FileText size={15} className={styles.panelIcon} aria-hidden="true" />
          Recent Notes
        </h2>
        {!!notes?.length && (
          <Link to="/notes" className={`${styles.panelLink} ${styles.panelLinkArrow}`}>
            View all <ArrowRight size={13} aria-hidden="true" />
          </Link>
        )}
      </div>

      {isLoading ? (
        <StatusMessage kind="loading" title="Loading notes…" compact />
      ) : isError ? (
        <StatusMessage kind="error" title="Couldn't load notes" hint={error.message} onRetry={() => refetch()} compact />
      ) : !notes?.length ? (
        <div className={styles.empty}>
          <FileText size={38} className={styles.emptyIcon} aria-hidden="true" />
          <p className={styles.emptyText}>No notes yet</p>
          <p className={styles.emptyHint}>Notes you create will appear here</p>
          <Link to="/notes/new" className={styles.emptyAction}>Write your first note</Link>
        </div>
      ) : (
        <ul className={styles.list}>
          {notes.map((note) => {
            const type = getNoteType(note.typeKey);
            const Icon = type.icon;
            return (
              <li key={note.id}>
                <Link to={`/notes/${note.id}`} className={styles.row}>
                  <span className={styles.rowIcon}><Icon size={15} aria-hidden="true" /></span>
                  <span className={styles.rowBody}>
                    <span className={styles.rowTitle}>{note.displayTitle}</span>
                    <span className={styles.rowMeta}>{type.label} · {timeAgo(note.lastActivityAt)}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
