// [NOMO-UI] One component for loading, empty and error states (spec 22),
// so every section looks and behaves the same.
import { type LucideIcon, Loader2, AlertCircle } from 'lucide-react';
import Button from './Button';
import styles from './ui.module.css';

interface Props {
  kind: 'loading' | 'empty' | 'error';
  title: string;
  hint?: string;
  icon?: LucideIcon;
  onRetry?: () => void;
  compact?: boolean;
}

export default function StatusMessage({ kind, title, hint, icon, onRetry, compact }: Props) {
  const Icon = kind === 'loading' ? Loader2 : kind === 'error' ? AlertCircle : icon;
  const iconCls = [
    styles.statusIcon,
    kind === 'error' ? styles.statusIconError : '',
    kind === 'loading' ? styles.spin : '',
  ].join(' ');
  return (
    <div
      className={compact ? `${styles.status} ${styles.statusCompact}` : styles.status}
      role={kind === 'error' ? 'alert' : 'status'}
    >
      {Icon && <Icon size={compact ? 26 : 34} className={iconCls} aria-hidden="true" />}
      <p className={styles.statusTitle}>{title}</p>
      {hint && <p className={styles.statusHint}>{hint}</p>}
      {onRetry && <Button size="sm" onClick={onRetry}>Try again</Button>}
    </div>
  );
}
