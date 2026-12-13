// Small input that turns each entry into a chip (Enter or comma adds, Backspace
// on an empty box removes the last, X removes one). Used for her fast-food order:
// "spicy", "no ice", "large fries". Text is kept as typed (not lower-cased).
import { useId, useState, type KeyboardEvent } from 'react';
import { X } from 'lucide-react';
import FormField, { describedBy, inputClass } from '../ui/FormField';
import notes from '../notes/notes.module.css';
import styles from './records.module.css';

interface Props {
  label: string;
  placeholder: string;
  value: string[];
  onChange: (items: string[]) => void;
  maxItems: number;
  maxLength: number;
  error?: string;
  autoFocus?: boolean;
}

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();

export default function ChipListInput({ label, placeholder, value, onChange, maxItems, maxLength, error, autoFocus }: Props) {
  const id = useId();
  const [text, setText] = useState('');
  const full = value.length >= maxItems;

  function commit(raw: string) {
    const next = [...value];
    for (const part of raw.split(',').map(clean).filter(Boolean)) {
      const item = part.slice(0, maxLength);
      if (!next.some((v) => v.toLowerCase() === item.toLowerCase())) next.push(item);
    }
    onChange(next.slice(0, maxItems));
    setText('');
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if ((e.key === 'Enter' || e.key === ',') && !e.ctrlKey && !e.metaKey) {
      e.preventDefault(); // Enter adds a chip; it never submits the form
      if (text.trim()) commit(text);
    } else if (e.key === 'Backspace' && !text && value.length) {
      onChange(value.slice(0, -1));
    }
  }

  return (
    <FormField id={id} label={label} error={error} hint={full ? `Up to ${maxItems}.` : 'Press Enter to add each one'}>
      <div className={inputClass(error, `${notes.tagBox} ${styles.chipBox}`)}>
        {value.map((item, i) => (
          <span key={`${item}-${i}`} className={`${styles.orderChip} ${notes.tagRemovable}`}>
            {item}
            <button type="button" className={notes.tagRemoveBtn} aria-label={`Remove ${item}`}
              onClick={() => onChange(value.filter((_, j) => j !== i))}>
              <X size={12} aria-hidden="true" />
            </button>
          </span>
        ))}
        <input
          id={id}
          className={notes.tagTextInput}
          value={text}
          placeholder={value.length ? '' : placeholder}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => text.trim() && commit(text)}
          aria-describedby={describedBy(id)}
          maxLength={maxLength + 1}
          disabled={full}
          autoFocus={autoFocus}
        />
      </div>
    </FormField>
  );
}
