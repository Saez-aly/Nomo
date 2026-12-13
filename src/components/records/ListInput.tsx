// An editable list: one row per item, X to remove, "+ Add …" for the next.
// Used for recipe ingredients and steps. Blank rows are dropped when saving.
import { useId } from 'react';
import { X } from 'lucide-react';
import FormField, { describedBy, inputClass } from '../ui/FormField';
import IconButton from '../ui/IconButton';
import styles from './records.module.css';
import notes from '../notes/notes.module.css';

interface Props {
  label: string;
  /** Singular word for buttons and screen readers, e.g. "ingredient". */
  itemName: string;
  value: string[];
  onChange: (items: string[]) => void;
  maxItems: number;
  maxLength: number;
  placeholder?: string;
  /** Numbered textareas (steps) instead of one-line inputs. */
  numbered?: boolean;
  error?: string;
}

export default function ListInput({
  label, itemName, value, onChange, maxItems, maxLength, placeholder, numbered = false, error,
}: Props) {
  const id = useId();
  const rows = value.length ? value : [''];
  const setRow = (i: number, v: string) => onChange(rows.map((r, j) => (j === i ? v : r)));
  const removeRow = (i: number) => onChange(rows.filter((_, j) => j !== i));
  const canAdd = rows.length < maxItems && rows[rows.length - 1].trim() !== '';

  return (
    <FormField id={`${id}-0`} label={label} error={error}>
      <div className={styles.listRows}>
        {rows.map((item, i) => (
          <div key={i} className={styles.listRow}>
            {numbered && <span className={styles.listNum} aria-hidden="true">{i + 1}.</span>}
            {numbered ? (
              <textarea
                id={`${id}-${i}`}
                className={inputClass(error, notes.grow)}
                rows={2}
                placeholder={placeholder}
                value={item}
                onChange={(e) => setRow(i, e.target.value)}
                aria-label={`${itemName} ${i + 1}`}
                aria-describedby={describedBy(`${id}-0`)}
                maxLength={maxLength + 20}
              />
            ) : (
              <input
                id={`${id}-${i}`}
                className={inputClass(error, notes.grow)}
                placeholder={placeholder}
                value={item}
                onChange={(e) => setRow(i, e.target.value)}
                onKeyDown={(e) => {
                  // Enter adds the next row, like a shopping list.
                  if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) {
                    e.preventDefault();
                    if (canAdd && i === rows.length - 1) onChange([...rows, '']);
                  }
                }}
                aria-label={`${itemName} ${i + 1}`}
                aria-describedby={describedBy(`${id}-0`)}
                maxLength={maxLength + 20}
                autoFocus={i > 0 && i === rows.length - 1 && !item}
              />
            )}
            {(rows.length > 1 || item) && (
              <IconButton icon={X} label={`Remove ${itemName} ${i + 1}`} size="sm" className={notes.embedRemove} onClick={() => removeRow(i)} />
            )}
          </div>
        ))}
        {canAdd && (
          <button type="button" className={notes.addLinkBtn} onClick={() => onChange([...rows, ''])}>
            + Add {itemName}
          </button>
        )}
      </div>
    </FormField>
  );
}
