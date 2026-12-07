// [NOMO-CHANGEPOINT] Phases 3-8: pass a real `count` to each card once
// the matching data model exists. Until then, count stays undefined (shows —).
import { Link } from 'react-router-dom';
import { type LucideIcon } from 'lucide-react';
import styles from './CategoryCard.module.css';

interface Props {
  label: string;
  icon:  LucideIcon;
  to:    string;
  /** Undefined until the matching data model is built. Renders '—' when absent. */
  count?: number;
}

export default function CategoryCard({ label, icon: Icon, to, count }: Props) {
  return (
    <Link to={to} className={styles.card}>
      <div className={styles.iconWrap}>
        <Icon size={20} className={styles.icon} aria-hidden="true" />
      </div>
      <div className={styles.body}>
        <span className={styles.count}>
          {count !== undefined ? count : '—'}
        </span>
        <span className={styles.label}>{label}</span>
      </div>
    </Link>
  );
}
