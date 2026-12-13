// Search box + option chips + active tag, for the Foods and Favorites lists.
// Same behaviour as NoteFilters: the parent keeps the values in the URL, typing is
// debounced (SEARCH_DEBOUNCE_MS), Esc clears.
import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { SEARCH_DEBOUNCE_MS, type Choice } from '../../config/nomo';
import IconButton from '../ui/IconButton';
import { inputClass } from '../ui/FormField';
import notes from '../notes/notes.module.css';

export interface FilterChange { search?: string; choice?: string; tag?: string }

interface Props {
  searchLabel: string;
  search: string;
  /** Chip group, e.g. food kinds or favorite categories. */
  choices: readonly Choice[];
  choicesLabel: string;
  choice: string;
  tag: string;
  onChange: (next: FilterChange) => void;
}

export default function RecordFilters({ searchLabel, search, choices, choicesLabel, choice, tag, onChange }: Props) {
  const [text, setText] = useState(search);
  useEffect(() => setText(search), [search]);
  useEffect(() => {
    if (text === search) return;
    const t = setTimeout(() => onChange({ search: text }), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [text]); // eslint-disable-line react-hooks/exhaustive-deps

  const clear = () => { setText(''); onChange({ search: '' }); };

  return (
    <div className={notes.filters}>
      <div className={notes.searchBox} role="search">
        <Search size={16} className={notes.searchIcon} aria-hidden="true" />
        <input
          type="search"
          className={inputClass(undefined, notes.searchInput)}
          placeholder={searchLabel}
          aria-label={searchLabel}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Escape' && text) { e.preventDefault(); clear(); } }}
          maxLength={100}
        />
        {text && <IconButton icon={X} label="Clear search" size="sm" className={notes.searchClear} onClick={clear} />}
      </div>

      <div className={notes.chips} role="group" aria-label={choicesLabel}>
        <button type="button" className={`${notes.chip} ${!choice ? notes.chipActive : ''}`}
          aria-pressed={!choice} onClick={() => onChange({ choice: '' })}>
          All
        </button>
        {choices.map(({ key, label, icon: Icon }) => (
          <button key={key} type="button" className={`${notes.chip} ${choice === key ? notes.chipActive : ''}`}
            aria-pressed={choice === key} onClick={() => onChange({ choice: choice === key ? '' : key })}>
            {Icon && <Icon size={13} aria-hidden="true" />}{label}
          </button>
        ))}
        {tag && (
          <span className={notes.activeFilter}>
            #{tag}
            <IconButton icon={X} label={`Remove tag filter ${tag}`} size="sm" onClick={() => onChange({ tag: '' })} />
          </span>
        )}
      </div>
    </div>
  );
}
