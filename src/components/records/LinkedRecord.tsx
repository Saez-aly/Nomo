// One link line on a record page: "From note: <title>" or "Food: <name>".
// Loads the linked record so it shows the CURRENT name; if it was deleted it
// says so (D-011 pick 3: links are checked when read, nothing is copied).
import { Link } from 'react-router-dom';
import { NotebookPen, Utensils } from 'lucide-react';
import { useLinkedFood, useLinkedNote } from '../../hooks/useLinks';
import { ApiError } from '../../lib/apiClient';
import type { LinkRef } from '../../types/records';
import styles from './records.module.css';
import notes from '../notes/notes.module.css';

interface Props {
  kind: 'note' | 'food';
  link: LinkRef;
}

export default function LinkedRecord({ kind, link }: Props) {
  // Only one of these runs (the other has no id).
  const note = useLinkedNote(kind === 'note' ? link.id : undefined);
  const food = useLinkedFood(kind === 'food' ? link.id : undefined);
  const q = kind === 'note' ? note : food;

  const Icon = kind === 'note' ? NotebookPen : Utensils;
  const prefix = kind === 'note' ? 'From note' : 'Food';
  const gone = q.error instanceof ApiError && q.error.status === 404;

  if (gone) {
    return (
      <p className={`${styles.linkRow} ${styles.linkMissing}`}>
        <Icon size={15} aria-hidden="true" />
        {kind === 'note' ? 'The original note was deleted' : 'This food was deleted'}
        {link.label ? ` (“${link.label}”)` : ''}
      </p>
    );
  }

  // While loading, or if the server is unreachable, the saved label still reads well.
  const name = note.data?.displayTitle ?? food.data?.name ?? link.label ?? '';
  const to = kind === 'note' ? `/notes/${link.id}` : `/foods/${link.id}`;
  return (
    <p className={styles.linkRow}>
      <Icon size={15} aria-hidden="true" />
      <span style={{ whiteSpace: 'nowrap' }}>{prefix}:</span>
      <Link to={to} className={notes.detailLink}>{name || 'Open'}</Link>
    </p>
  );
}
