// Row of tiny embed buttons under the editor: image · link · location · calendar.
// Each one shows or hides its field. `end` is an optional slot on the right.
import { type ReactNode } from 'react';
import { ImageIcon, Link2, MapPin, CalendarDays } from 'lucide-react';
import IconButton from '../ui/IconButton';
import styles from './notes.module.css';

export type EmbedKind = 'link' | 'location' | 'date';

interface Props {
  open: Record<EmbedKind, boolean>;
  onToggle: (kind: EmbedKind) => void;
  /** Reminders always show the date, so its button is locked on. */
  dateLocked?: boolean;
  end?: ReactNode;
}

export default function EmbedToolbar({ open, onToggle, dateLocked, end }: Props) {
  return (
    <div className={styles.toolbar} role="toolbar" aria-label="Add to this entry">
      {/* [NOMO-TODO] Phase 3C (D-009 C3): image upload needs Cloudinary or S3.
          Button is disabled until the upload endpoint exists. */}
      <IconButton icon={ImageIcon} label="Add image" title="Images coming soon" size="sm" disabled />
      <IconButton icon={Link2} label={open.link ? 'Remove links' : 'Add link'} size="sm" active={open.link} onClick={() => onToggle('link')} />
      <IconButton icon={MapPin} label={open.location ? 'Remove location' : 'Add location'} size="sm" active={open.location} onClick={() => onToggle('location')} />
      <IconButton icon={CalendarDays} label={dateLocked ? 'Date (required for reminders)' : open.date ? 'Remove date' : 'Add date'}
        size="sm" active={open.date} disabled={dateLocked} onClick={() => onToggle('date')} />
      <span className={styles.toolbarSpacer} />
      {end}
    </div>
  );
}
