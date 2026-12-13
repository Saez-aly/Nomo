// Search box + entry-type chips + active tag. The parent keeps the values in the
// URL (?search=&type=&tag=) so filters survive refresh and the Back button.
import { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { NOTE_TYPES, SEARCH_DEBOUNCE_MS } from '../../config/nomo';
import IconButton from '../ui/IconButton';
import { inputClass } from '../ui/FormField';
import styles from './notes.module.css';

interface Props {
  search: string;
  typeKey: string;
  tag: string;
  onChange: (next: { search?: string; type?: string; tag?: string }) => void;
  /** Changes each time the mobile Search tab is tapped; focuses the search box. */
  focusKey?: string;
}

export default function NoteFilters({ search, typeKey, tag, onChange, focusKey }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (focusKey) inputRef.current?.focus(); }, [focusKey]);

  // Local text so typing feels instant; the URL (and the server request) updates
  // only after a short pause. [NOMO-CONFIG] SEARCH_DEBOUNCE_MS in config/nomo.ts.
  const [text, setText] = useState(search);
  useEffect(() => setText(search), [search]);
  useEffect(() => {
    if (text === search) return;
    const t = setTimeout(() => onChange({ search: text }), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [text]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={styles.filters}>
      <div className={styles.searchBox} role="search">
        <Search size={16} className={styles.searchIcon} aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          className={inputClass(undefined, styles.searchInput)}
          placeholder="Search notes"
          aria-label="Search notes"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Escape' && text) { e.preventDefault(); setText(''); onChange({ search: '' }); } }}
          maxLength={100}
        />
        {text && (
          <IconButton icon={X} label="Clear search" size="sm" className={styles.searchClear}
            onClick={() => { setText(''); onChange({ search: '' }); }} />
        )}
      </div>

      <div className={styles.chips} role="group" aria-label="Filter by entry type">
        <button type="button" className={`${styles.chip} ${!typeKey ? styles.chipActive : ''}`}
          aria-pressed={!typeKey} onClick={() => onChange({ type: '' })}>
          All
        </button>
        {NOTE_TYPES.map(({ key, label, icon: Icon }) => (
          <button key={key} type="button" className={`${styles.chip} ${typeKey === key ? styles.chipActive : ''}`}
            aria-pressed={typeKey === key} onClick={() => onChange({ type: typeKey === key ? '' : key })}>
            <Icon size={13} aria-hidden="true" />{label}
          </button>
        ))}
        {tag && (
          <span className={styles.activeFilter}>
            #{tag}
            <IconButton icon={X} label={`Remove tag filter ${tag}`} size="sm" onClick={() => onChange({ tag: '' })} />
          </span>
        )}
      </div>
    </div>
  );
}
