// [NOMO-UI] Mobile navigation — hidden on desktop via CSS.
// Top bar: Nomo logo.
// Bottom bar: 5 primary tabs (most important sections).
// [NOMO-CHANGEPOINT] Phase 9: add profile avatar to top bar.
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Utensils,
  Heart,
  Gift,
} from 'lucide-react';
import styles from './MobileNav.module.css';

// Mobile bottom bar shows only the 5 most-used sections.
// All other sections remain accessible via sidebar on desktop.
// [NOMO-CONFIG] Change the 5 tabs to match your most-used categories.
const MOBILE_TABS = [
  { to: '/',          icon: LayoutDashboard, label: 'Home'      },
  { to: '/notes',     icon: FileText,        label: 'Notes'     },
  { to: '/foods',     icon: Utensils,        label: 'Foods'     },
  { to: '/favorites', icon: Heart,           label: 'Favorites' },
  { to: '/gifts',     icon: Gift,            label: 'Gifts'     },
] as const;

export default function MobileNav() {
  return (
    <>
      {/* ── Top bar ───────────────────────────────────────────────────────── */}
      <header className={styles.topBar}>
        {/* Decorative: the "Nomo" text beside it already names the app. */}
        <img className={styles.topBarIcon} src="/apple-touch-icon.png" alt="" />
        <span className={styles.topBarLogo}>Nomo</span>
      </header>

      {/* ── Bottom tab bar ────────────────────────────────────────────────── */}
      <nav className={styles.bottomNav} aria-label="Mobile navigation">
        {MOBILE_TABS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              [styles.tab, isActive ? styles.tabActive : ''].join(' ')
            }
          >
            <Icon size={21} aria-hidden="true" />
            <span className={styles.tabLabel}>{label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}
