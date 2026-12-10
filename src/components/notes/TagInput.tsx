// Tags: type and press Enter or comma to add; Backspace on an empty box removes
// the last one. The server normalises them (spec 15.2): "#Craving" → "craving".
import { useId, useState, type KeyboardEvent } from 'react';
import { X } from 'lucide-react';
import { NOTE_LIMITS } from '../../config/nomo';
import FormField, { describedBy, inputClass } from '../ui/FormField';
import styles from './notes.module.css';

interface Props {
  value: string[];
  onChange: (tags: string[]) => void;
  error?: string;
}

const clean = (t: string) => t.trim().replace(/^#+/, '').replace(/\s+/g, ' ').toLowerCase();

export default function TagInput({ value, onChange, error }: Props) {
  const id = useId();
  const [text, setText] = useState('');

  function commit(raw: string) {
    const parts = raw.split(',').map(clean).filter(Boolean);
    const next = [...value];
    for (const p of parts) if (!next.includes(p)) next.push(p);
    onChange(next.slice(0, NOTE_LIMITS.tagsMax));
    setText('');
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if ((e.key === 'Enter' || e.key === ',') && text.trim()) {
      e.preventDefault();
      commit(text);
    } else if (e.key === 'Backspace' && !text && value.length) {
      onChange(value.slice(0, -1));
    }
  }

  return (
    <FormField id={id} label="Tags" error={error} hint="Press Enter or comma to add">
      <div className={inputClass(error, styles.tagBox)}>
        {value.map((t) => (
          <span key={t} className={`${styles.tag} ${styles.tagRemovable}`}>
            #{t}
            <button type="button" className={styles.tagRemoveBtn} aria-label={`Remove tag ${t}`}
              onClick={() => onChange(value.filter((x) => x !== t))}>
              <X size={12} aria-hidden="true" />
            </button>
          </span>
        ))}
        <input
          id={id}
          className={styles.tagTextInput}
          value={text}
          placeholder={value.length ? '' : 'craving, filipino…'}
          onChange={(e) => (e.target.value.endsWith(',') ? commit(e.target.value) : setText(e.target.value))}
          onKeyDown={onKeyDown}
          onBlur={() => text.trim() && commit(text)}
          aria-describedby={describedBy(id)}
          maxLength={NOTE_LIMITS.tag + 1}
          disabled={value.length >= NOTE_LIMITS.tagsMax}
        />
      </div>
    </FormField>
  );
}
