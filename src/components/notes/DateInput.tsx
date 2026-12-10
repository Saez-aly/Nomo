// Date field: type mmddyy (120826) or mm/dd/yyyy, or tap the calendar icon for
// the browser / phone date picker. Shows a friendly preview ("this Thursday").
import { useId, useRef } from 'react';
import { CalendarDays } from 'lucide-react';
import { parseDateInput, friendlyDate, formatDay, toDateInputText } from '../../lib/dates';
import FormField, { describedBy, inputClass } from '../ui/FormField';
import IconButton from '../ui/IconButton';
import styles from './notes.module.css';

interface Props {
  value: string;              // what the user typed
  onChange: (text: string) => void;
  error?: string;
  label?: string;
  autoFocus?: boolean;
}

export default function DateInput({ value, onChange, error, label = 'Date', autoFocus }: Props) {
  const id = useId();
  const picker = useRef<HTMLInputElement>(null);
  const iso = value.trim() ? parseDateInput(value) : null;

  const hint = iso
    ? `${friendlyDate(iso)} · ${formatDay(iso, new Date(0))}`  // e.g. "this Thursday · Dec 10, 2026"
    : 'Type mmddyy, e.g. 120826';

  function openPicker() {
    const el = picker.current;
    if (!el) return;
    // showPicker() opens the native calendar (Chrome, Edge, Safari 16+, Firefox 101+).
    try { el.showPicker(); } catch { el.focus(); el.click(); }
  }

  return (
    <FormField id={id} label={label} hideLabel error={error ?? (value.trim() && !iso ? "That date isn't valid. Try 120826 or 12/08/2026." : undefined)} hint={hint}>
      <div className={styles.dateWrap}>
        <input
          id={id}
          className={inputClass(error)}
          inputMode="numeric"
          placeholder="mmddyy"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby={describedBy(id)}
          aria-invalid={!!error || undefined}
          autoFocus={autoFocus}
          maxLength={10}
        />
        <IconButton icon={CalendarDays} label="Pick a date from the calendar" onClick={openPicker} />
        <input
          ref={picker}
          type="date"
          className={styles.datePicker}
          tabIndex={-1}
          aria-hidden="true"
          value={iso ?? ''}
          onChange={(e) => e.target.value && onChange(toDateInputText(e.target.value))}
        />
      </div>
    </FormField>
  );
}
