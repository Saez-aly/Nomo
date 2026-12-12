// [NOMO-UI] Desktop-only sidebar. Hidden on mobile via CSS.
// [NOMO-CHANGEPOINT] Phase 9: pull theme colour from user settings.
// [NOMO-CHANGEPOINT] Phase 13: replace DEV_LABEL with real auth user.
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Utensils,
  Heart,
  Gift,
  Activity,
  Calendar,
  Images,
  Users,
} from 'lucide-react';
import styles from './Sidebar.module.css';

// [NOMO-CONFIG] Navigation items. Add or reorder here as new phases complete.
const NAV_ITEMS = [
  { to: '/',          icon: LayoutDashboard, label: 'Dashboard'     },
  { to: '/notes',     icon: FileText,        label: 'Notes'         },
  { to: '/foods',     icon: Utensils,        label: 'Foods'         },
  { to: '/favorites', icon: Heart,           label: 'Her Favorites' },
  { to: '/gifts',     icon: Gift,            label: 'Gift Ideas'    },
  { to: '/cycle',     icon: Activity,        label: 'Cycle Tracker' },
  { to: '/calendar',  icon: Calendar,        label: 'Calendar'      },
  { to: '/album',     icon: Images,          label: 'Album'         },
  { to: '/people',    icon: Users,           label: 'People'        },
] as const;

export default function Sidebar() {
  return (
    <aside className={styles.sidebar}>

      {/* ── Logo ──────────────────────────────────────────────────────────── */}
      <div className={styles.logo}>
        {/* Decorative: the "Nomo" text beside it already names the app. */}
        <img className={styles.logoIcon} src="/apple-touch-icon.png" alt="" />
        <div className={styles.logoText}>
          <span className={styles.logoMark}>Nomo</span>
          <span className={styles.logoTagline}>Get to Nomo.</span>
        </div>
      </div>

      {/* ── Navigation ────────────────────────────────────────────────────── */}
      <nav className={styles.nav} aria-label="Main navigation">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}          /* 'end' makes / only match exactly */
            className={({ isActive }) =>
              [styles.navItem, isActive ? styles.navItemActive : ''].join(' ')
            }
          >
            <Icon size={17} aria-hidden="true" className={styles.navIcon} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* ── User ──────────────────────────────────────────────────────────── */}
      {/* [NOMO-CHANGEPOINT] Phase 13: replace static values with auth user. */}
      <div className={styles.user}>
        <div className={styles.avatar} aria-hidden="true">D</div>
        <div className={styles.userInfo}>
          <span className={styles.userName}>Dev User</span>
          <span className={styles.userSub}>Personal space</span>
        </div>
      </div>

    </aside>
  );
}
