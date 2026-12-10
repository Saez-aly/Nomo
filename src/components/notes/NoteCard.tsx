// One entry in the Notes list. The whole card opens the note; tag buttons filter.
// [NOMO-SECURITY] Text is rendered as plain text by React (never as HTML).
import { Link } from 'react-router-dom';
import { MessageSquare, MapPin, CalendarDays, Check } from 'lucide-react';
import type { NoteRecord } from '../../types/records';
import { getNoteType } from '../../config/nomo';
import { timeAgo, friendlyDate, formatDay, daysFromToday } from '../../lib/dates';
import styles from './notes.module.css';

interface Props {
  note: NoteRecord;
  onTag: (tag: string) => void;
}

export default function NoteCard({ note, onTag }: Props) {
  const type = getNoteType(note.typeKey);
  const Icon = type.icon;
  const isReminder = type.behavior === 'reminder';
  const done = isReminder && !!note.completedAt;
  const hasTitle = !!note.title;

  return (
    <article className={`${styles.card} ${styles.noteCard} ${done ? styles.noteCardDone : ''}`}>
      <div className={styles.meta}>
        <span className={styles.typeBadge}><Icon size={13} aria-hidden="true" />{type.label}</span>
        <span>{timeAgo(note.lastActivityAt)}{note.editedAt ? ' · edited' : ''}</span>
      </div>

      <Link to={`/notes/${note.id}`} className={styles.cardLink}>
        {hasTitle
          ? <h2 className={styles.cardTitle}>{note.title}</h2>
          : <p className={styles.cardTitle}>{note.displayTitle}</p>}
      </Link>
      {hasTitle && <p className={styles.cardBody}>{note.body}</p>}

      {(note.eventDate || note.location || !!note.replyCount) && (
        <div className={styles.meta}>
          {note.eventDate && (
            isReminder ? (
              <span className={`${styles.metaItem} ${!done && daysFromToday(note.eventDate) <= 1 ? styles.metaUrgent : ''}`}>
                {done ? <Check size={13} aria-hidden="true" /> : <CalendarDays size={13} aria-hidden="true" />}
                {done ? 'Done' : friendlyDate(note.eventDate)}
              </span>
            ) : (
              <span className={styles.metaItem}><CalendarDays size={13} aria-hidden="true" />{formatDay(note.eventDate)}</span>
            )
          )}
          {note.location && <span className={styles.metaItem}><MapPin size={13} aria-hidden="true" />{note.location}</span>}
          {!!note.replyCount && (
            <span className={styles.metaItem}>
              <MessageSquare size={13} aria-hidden="true" />
              {note.replyCount} {note.replyCount === 1 ? 'update' : 'updates'}
            </span>
          )}
        </div>
      )}

      {note.tags.length > 0 && (
        <div className={styles.tags}>
          {note.tags.map((t) => (
            <button key={t} type="button" className={styles.tag} onClick={() => onTag(t)} aria-label={`Show notes tagged ${t}`}>
              #{t}
            </button>
          ))}
        </div>
      )}
    </article>
  );
}
