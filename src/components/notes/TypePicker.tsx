// Entry-type choice in the editor (radio buttons styled as pills).
// The list comes from NOTE_TYPES in src/config/nomo.ts.
import { NOTE_TYPES, getNoteType } from '../../config/nomo';
import styles from './notes.module.css';
import ui from '../ui/ui.module.css';

interface Props {
  value: string;
  onChange: (key: string) => void;
}

export default function TypePicker({ value, onChange }: Props) {
  // A note whose type was removed from the config keeps it (shown as "Other").
  const options = NOTE_TYPES.some((t) => t.key === value) ? NOTE_TYPES : [...NOTE_TYPES, getNoteType(value)];
  return (
    <fieldset className={styles.typePicker}>
      <legend className={ui.label}>Entry type</legend>
      {options.map(({ key, label, icon: Icon, hint }) => (
        <label key={key} className={styles.typeOption} title={hint}>
          <input type="radio" name="entry-type" value={key} checked={value === key} onChange={() => onChange(key)} />
          <span className={styles.chip}><Icon size={13} aria-hidden="true" />{label}</span>
        </label>
      ))}
    </fieldset>
  );
}
