// Web links: one row each, with a small X to remove and "+ Add another link".
// [NOMO-SECURITY] The server keeps only http:// and https:// links.
import { useId } from 'react';
import { Link2, X } from 'lucide-react';
import { NOTE_LIMITS } from '../../config/nomo';
import FormField, { describedBy, inputClass } from '../ui/FormField';
import IconButton from '../ui/IconButton';
import styles from './notes.module.css';

interface Props {
  value: string[];
  onChange: (links: string[]) => void;
  onRemoveAll: () => void;
  error?: string;
}

export default function LinksInput({ value, onChange, onRemoveAll, error }: Props) {
  const id = useId();
  const rows = value.length ? value : [''];

  const setRow = (i: number, v: string) => onChange(rows.map((r, j) => (j === i ? v : r)));
  const removeRow = (i: number) => {
    const next = rows.filter((_, j) => j !== i);
    if (next.length) onChange(next); else onRemoveAll();
  };

  return (
    <div className={styles.embedRow}>
      <Link2 size={16} className={styles.embedIcon} aria-hidden="true" />
      <div className={styles.grow}>
      <FormField id={`${id}-0`} label="Links" hideLabel error={error}>
        <div className={styles.filters}>
          {rows.map((link, i) => (
            <div key={i} className={styles.embedRow}>
              <input
                id={`${id}-${i}`}
                className={inputClass(error, styles.grow)}
                type="url"
                inputMode="url"
                placeholder="https://"
                value={link}
                onChange={(e) => setRow(i, e.target.value)}
                aria-label={`Link ${i + 1}`}
                aria-describedby={describedBy(`${id}-0`)}
                autoFocus={i === rows.length - 1 && !link}
              />
              <IconButton icon={X} label={`Remove link ${i + 1}`} size="sm" className={styles.embedRemove} onClick={() => removeRow(i)} />
            </div>
          ))}
          {rows.length < NOTE_LIMITS.linksMax && rows[rows.length - 1].trim() !== '' && (
            <button type="button" className={styles.addLinkBtn} onClick={() => onChange([...rows, ''])}>
              + Add another link
            </button>
          )}
        </div>
      </FormField>
      </div>
    </div>
  );
}
