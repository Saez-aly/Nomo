// /notes/:id — read a note, tick a reminder, see edit history, add dated
// updates, edit or delete (with confirm).
// [NOMO-SECURITY] All note text is rendered as plain text; links open in a new
// tab with rel="noopener noreferrer" (the server already allows only http/https).
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, History, Link2, MapPin, Pencil, Trash2 } from 'lucide-react';
import { useDeleteNote, useNote, useToggleReminder } from '../../hooks/useNotes';
import { getNoteType } from '../../config/nomo';
import { formatDateTime, formatDay, friendlyDate } from '../../lib/dates';
import { ApiError } from '../../lib/apiClient';
import ReplyThread from '../../components/notes/ReplyThread';
import RevisionHistory from '../../components/notes/RevisionHistory';
import IconButton from '../../components/ui/IconButton';
import Button from '../../components/ui/Button';
import StatusMessage from '../../components/ui/StatusMessage';
import SaveStatus from '../../components/ui/SaveStatus';
import styles from '../../components/notes/notes.module.css';
import ui from '../../components/ui/ui.module.css';

export default function NoteDetail() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { data: note, isLoading, isError, error, refetch } = useNote(id);
  const remove = useDeleteNote();
  const toggle = useToggleReminder();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  // "Saved ✓" after coming back from the editor; fades after a few seconds.
  const [justSaved, setJustSaved] = useState(!!(location.state as { saved?: boolean } | null)?.saved);
  useEffect(() => {
    if (!justSaved) return;
    const t = setTimeout(() => setJustSaved(false), 3000);
    return () => clearTimeout(t);
  }, [justSaved]);

  // ← Back returns to the list exactly as it was (search and filters kept).
  const back = () => (location.key !== 'default' ? navigate(-1) : navigate('/notes'));

  const topBar = (
    <div className={styles.topBar}>
      <IconButton icon={ArrowLeft} label="Back to notes" onClick={back} />
      {note && (
        <div className={styles.topBarGroup}>
          <SaveStatus state={justSaved ? 'saved' : 'idle'} />
          <IconButton icon={History} label={`Edit history${note.revisionCount ? ` (${note.revisionCount})` : ''}`}
            active={showHistory} onClick={() => setShowHistory((v) => !v)} />
          <Link to={`/notes/${note.id}/edit`} className={`${ui.button} ${ui.secondary} ${ui.sm}`}>
            <Pencil size={14} aria-hidden="true" /> Edit
          </Link>
          <IconButton icon={Trash2} label="Delete" onClick={() => { remove.reset(); setConfirmDelete(true); }} />
        </div>
      )}
    </div>
  );

  if (isLoading) return <div className={styles.page}>{topBar}<StatusMessage kind="loading" title="Loading note…" /></div>;
  if (isError || !note) {
    const gone = error instanceof ApiError && error.status === 404;
    return (
      <div className={styles.page}>
        {topBar}
        <StatusMessage kind="error" title={gone ? "This note doesn't exist or was deleted" : "Couldn't load this note"}
          hint={gone ? undefined : error?.message} onRetry={gone ? undefined : () => refetch()} />
      </div>
    );
  }

  const type = getNoteType(note.typeKey);
  const Icon = type.icon;
  const isReminder = type.behavior === 'reminder';
  const done = !!note.completedAt;

  return (
    <div className={styles.page}>
      {topBar}

      {confirmDelete && (
        <div className={`${styles.banner} ${styles.bannerError}`} role="alertdialog" aria-label="Delete this note?">
          <span>Delete this note? Its updates and edit history are deleted too. This can't be undone.</span>
          <span className={styles.bannerActions}>
            <Button size="sm" onClick={() => setConfirmDelete(false)} autoFocus>Cancel</Button>
            <Button size="sm" variant="danger" loading={remove.isPending}
              onClick={() => remove.mutate(note.id, { onSuccess: () => navigate('/notes', { replace: true }) })}>
              Delete
            </Button>
          </span>
          {remove.isError && <span role="alert">Couldn't delete: {remove.error.message}</span>}
        </div>
      )}

      {showHistory && <RevisionHistory noteId={note.id} onClose={() => setShowHistory(false)} />}

      <article className={`${styles.card} ${styles.article}`}>
        <div className={styles.meta}>
          <span className={styles.typeBadge}><Icon size={13} aria-hidden="true" />{type.label}</span>
          <span>{formatDateTime(note.createdAt)}</span>
          {note.editedAt && <span>· edited {formatDateTime(note.editedAt)}</span>}
        </div>

        {note.title && <h1 className={styles.articleTitle}>{note.title}</h1>}
        <p className={styles.articleBody}>{note.body}</p>

        {(note.eventDate || note.location || note.links.length > 0) && (
          <div className={styles.details}>
            {note.eventDate && (
              isReminder ? (
                <label className={styles.doneToggle}>
                  <input type="checkbox" checked={done} disabled={toggle.isPending}
                    onChange={() => toggle.mutate({ id: note.id, completed: !done })} />
                  {done ? 'Done' : 'Mark done'} · {friendlyDate(note.eventDate)} ({formatDay(note.eventDate)})
                </label>
              ) : (
                <span className={styles.detailRow}><CalendarDays size={15} aria-hidden="true" />{formatDay(note.eventDate, new Date(0))}</span>
              )
            )}
            {toggle.isError && <span className={ui.error} role="alert">Couldn't update: {toggle.error.message}</span>}
            {note.location && <span className={styles.detailRow}><MapPin size={15} aria-hidden="true" />{note.location}</span>}
            {note.links.map((href) => (
              <span key={href} className={styles.detailRow}>
                <Link2 size={15} aria-hidden="true" />
                <a href={href} target="_blank" rel="noopener noreferrer" className={styles.detailLink}>{href}</a>
              </span>
            ))}
          </div>
        )}

        {note.tags.length > 0 && (
          <div className={styles.tags}>
            {note.tags.map((t) => (
              <Link key={t} to={`/notes?tag=${encodeURIComponent(t)}`} className={styles.tag}>#{t}</Link>
            ))}
          </div>
        )}
        {/* [NOMO-TODO] Phase 3C: image attachments (slideshow) render here. */}
        {/* [NOMO-CHANGEPOINT] Phase 8 people / Phase 10 related records render here. */}
      </article>

      <ReplyThread noteId={note.id} />
    </div>
  );
}
