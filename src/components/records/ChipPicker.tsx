// Pick one (radio) or several (checkbox) options, styled as pills.
// An option with a tone is coloured when picked (food kinds). With `clearable`,
// tapping the picked option again clears it (pick one, or none).
// Options come from src/config/nomo.ts (FOOD_CLASSIFICATIONS, FAVORITE_CATEGORIES).
import { useId, type CSSProperties } from 'react';
import type { Choice } from '../../config/nomo';
import notes from '../notes/notes.module.css';
import ui from '../ui/ui.module.css';

type Props = {
  legend: string;
  options: readonly Choice[];
  error?: string;
} & (
  | { multiple: true; value: string[]; onChange: (keys: string[]) => void }
  | { multiple?: false; value: string; onChange: (key: string) => void; clearable?: boolean }
);

const toneStyle = (tone: string) => ({
  '--tone-bg': `var(--kind-${tone}-bg)`,
  '--tone-border': `var(--kind-${tone}-border)`,
  '--tone-text': `var(--kind-${tone}-text)`,
}) as CSSProperties;

export default function ChipPicker(props: Props) {
  const { legend, options, error } = props;
  const name = useId();
  const isOn = (key: string) => (props.multiple ? props.value.includes(key) : props.value === key);

  function toggle(key: string) {
    if (props.multiple) {
      const on = props.value.includes(key);
      // Keep the config order so the saved list is stable.
      props.onChange(options.map((o) => o.key).filter((k) => (k === key ? !on : props.value.includes(k))));
    } else {
      props.onChange(key);
    }
  }

  return (
    <fieldset className={notes.typePicker} aria-describedby={error ? `${name}-err` : undefined}>
      <legend className={ui.label}>{legend}</legend>
      {options.map(({ key, label, icon: Icon, tone }) => (
        <label key={key} className={notes.typeOption}>
          <input type={props.multiple ? 'checkbox' : 'radio'} name={name} value={key} checked={isOn(key)} onChange={() => toggle(key)}
            // A radio fires no change when tapped while picked; this lets it clear.
            onClick={() => { if (!props.multiple && props.clearable && props.value === key) props.onChange(''); }} />
          <span className={tone ? `${notes.chip} ${notes.chipToned}` : notes.chip} style={tone ? toneStyle(tone) : undefined}>
            {Icon && <Icon size={13} aria-hidden="true" />}{label}
          </span>
        </label>
      ))}
      {error && <p id={`${name}-err`} className={ui.error} style={{ width: '100%' }}>{error}</p>}
    </fieldset>
  );
}
