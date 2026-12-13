// [NOMO-CHANGEPOINT] Phases 4-8: pass a real `count` to each card once
// the matching data model exists. Until then, count stays undefined (shows —).
// Same look on every screen: icon, name, "24 items", with a picture on the right
// (soft placeholder until DASHBOARD_IMAGES in src/config/nomo.ts has one).
// Desktop adds an arrow. Mobile ("Quick access"): `size` small = top row of 3
// (no picture), large = bottom row of 2 (see Dashboard.module.css for the crop math).
import { Link } from 'react-router-dom';
import { MoveRight, type LucideIcon } from 'lucide-react';
import styles from './CategoryCard.module.css';

interface Props {
  label: string;
  icon:  LucideIcon;
  to:    string;
  /** Undefined until the matching data model is built. Renders '—' when absent. */
  count?: number;
  /** Words after the number: [one, many], e.g. ['entry', 'entries']. */
  unit?: readonly [string, string];
  /** Mobile size. Desktop ignores it. */
  size?: 'small' | 'large';
  /** Picture on the right. Empty = placeholder. */
  image?: string;
  /** Draw the icon solid. */
  filled?: boolean;
}

export default function CategoryCard({ label, icon: Icon, to, count, unit, size = 'small', image, filled }: Props) {
  const cls = [styles.card, styles[size]].join(' ');
  return (
    <Link to={to} className={cls}>
      <div className={styles.iconWrap}>
        <Icon size={26} className={styles.icon} aria-hidden="true" fill={filled ? 'currentColor' : 'none'} />
      </div>
      <div className={styles.body}>
        <span className={styles.count}>
          {count !== undefined ? count : '—'}
          {unit && count !== undefined && <span className={styles.unit}> {count === 1 ? unit[0] : unit[1]}</span>}
        </span>
        <span className={styles.label}>{label}</span>
      </div>
      <MoveRight size={22} strokeWidth={1.25} className={styles.arrow} aria-hidden="true" />
      {image
        ? <img className={styles.art} src={image} alt="" />
        : <Icon className={`${styles.art} ${styles.artPlaceholder}`} aria-hidden="true" strokeWidth={1} />}
    </Link>
  );
}
