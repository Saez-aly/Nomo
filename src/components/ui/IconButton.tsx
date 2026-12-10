// [NOMO-UI] Small round icon button (X close, ← back, toolbar icons).
// `label` is required: screen readers and the hover tooltip use it.
import { type ButtonHTMLAttributes } from 'react';
import { type LucideIcon } from 'lucide-react';
import styles from './ui.module.css';

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon: LucideIcon;
  label: string;
  size?: 'sm' | 'md';
  active?: boolean;
}

export default function IconButton({
  icon: Icon, label, size = 'md', active = false, className, type = 'button', title, ...rest
}: Props) {
  const cls = [
    styles.iconButton,
    size === 'sm' ? styles.iconButtonSm : '',
    active ? styles.iconButtonActive : '',
    className ?? '',
  ].join(' ');
  return (
    <button type={type} className={cls} aria-label={label} title={title ?? label} aria-pressed={active || undefined} {...rest}>
      <Icon size={size === 'sm' ? 15 : 18} aria-hidden="true" />
    </button>
  );
}
