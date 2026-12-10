// Edit history (spec 10.1): the original entry plus every earlier version.
// X closes the panel; ← Back returns from one version to the list.
import { useState } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { useNoteRevisions } from '../../hooks/useNotes';
import { formatDateTime } from '../../lib/dates';
import type { NoteVersion } from '../../types/records';
import StatusMessage from '../ui/StatusMessage';
import IconButton from '../ui/IconButton';
import styles from './notes.module.css';

interface Props {
  noteId: string;
  onClose: () => void;
}

type Selected = { label: string; version: NoteVersion };

export default function RevisionHistory({ noteId, onClose }: Props) {
  const { data, isLoading, isError, error, refetch } = useNoteRevisions(noteId);
  const [selected, setSelected] = useState<Selected | null>(null);

  return (
    <section className={`${styles.card} ${styles.historyPanel}`} aria-label="Edit history"
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); if (selected) setSelected(null); else onClose(); } }}>
      <div className={styles.topBar}>
        <div className={styles.topBarGroup}>
          {selected && <IconButton icon={ArrowLeft} label="Back to history list" size="sm" onClick={() => setSelected(null)} />}
          <h2 className={styles.sectionTitle}>{selected ? selected.label : 'Edit history'}</h2>
        </div>
        <IconButton icon={X} label="Close history" size="sm" onClick={onClose} autoFocus />
      </div>

      {isLoading ? (
        <StatusMessage kind="loading" title="Loading history…" compact />
      ) : isError ? (
        <StatusMessage kind="error" title="Couldn't load history" hint={error.message} onRetry={() => refetch()} compact />
      ) : data && selected ? (
        <div className={styles.historyVersion}>
          <p className={styles.historyDate}>{formatDateTime(selected.version.savedAt)}</p>
          {selected.version.title && <h3 className={styles.cardTitle}>{selected.version.title}</h3>}
          <p className={styles.articleBody}>{selected.version.body}</p>
        </div>
      ) : data ? (
        // Each revision is the note as it was BEFORE an edit, newest first, so the
        // oldest revision is version 1 = the original. With no edits, show the original.
        <ul className={styles.historyList}>
          {(data.revisions.length
            ? data.revisions.map((r, i) => ({
                key: r.id,
                n: data.revisions.length - i,
                // Written when the previous version was replaced (or at creation for the original).
                version: { ...r, savedAt: data.revisions[i + 1]?.savedAt ?? data.original.savedAt } as NoteVersion,
              }))
            : [{ key: 'original', n: 1, version: data.original }]
          ).map(({ key, n, version }) => {
            const label = n === 1 ? 'Original' : `Version ${n}`;
            return (
              <li key={key}>
                <button type="button" className={styles.historyItem} onClick={() => setSelected({ label, version })}>
                  <span className={styles.historyLabel}>{n === 1 ? 'Original · as first written' : label}</span>
                  <span className={styles.historyDate}>{formatDateTime(version.savedAt)}</span>
                </button>
              </li>
            );
          })}
          {!data.revisions.length && <li className={styles.historyDate}>No edits yet — this is still the original.</li>}
        </ul>
      ) : null}
    </section>
  );
}
