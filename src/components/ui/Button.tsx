// [NOMO-UI] Reusable button. variant: primary (rose), secondary (outlined),
// ghost (text only), danger (delete). `loading` shows a spinner and blocks clicks.
import { type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import styles from './ui.module.css';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
  loading?: boolean;
  icon?: ReactNode;
}

export default function Button({
  variant = 'secondary', size = 'md', loading = false, icon, children, className, disabled, type = 'button', ...rest
}: Props) {
  const cls = [styles.button, styles[variant], size === 'sm' ? styles.sm : '', className ?? ''].join(' ');
  return (
    <button type={type} className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading ? <Loader2 size={15} className={styles.spin} aria-hidden="true" /> : icon}
      {children}
    </button>
  );
}
