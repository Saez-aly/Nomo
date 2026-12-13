// [NOMO-UI] Desktop sidebar (769px and wider). Hidden on mobile via CSS.
// Desktop reference image: logo + "Dear, <name>." · sections · Profile + Settings at the bottom.
// Search sits top-right on the dashboard (DesktopSearch), not here.
// [NOMO-CHANGEPOINT] Phase 9: pull theme colour from user settings.
// [NOMO-CHANGEPOINT] Phase 13: DEV_USER becomes the signed-in user.
import { NavLink } from 'react-router-dom';
// [NOMO-CONFIG] Items live in src/config/navigation.ts (shared with mobile).
import { NAV_ITEMS, SIDEBAR_FOOTER_ITEMS, type NavItem } from '../../config/navigation';
import { APP_NAME, DEV_USER } from '../../config/nomo';
import styles from './Sidebar.module.css';

function SidebarLink({ to, icon: Icon, label, filled, state }: NavItem) {
  return (
    <NavLink
      to={to}
      state={state}
      end={to === '/'}          /* 'end' makes / only match exactly */
      className={({ isActive }) =>
        [styles.navItem, isActive ? styles.navItemActive : ''].join(' ')
      }
    >
      <Icon
        size={18}
        aria-hidden="true"
        className={styles.navIcon}
        fill={filled ? 'currentColor' : 'none'}
      />
      <span>{label}</span>
    </NavLink>
  );
}

export default function Sidebar() {
  return (
    <aside className={styles.sidebar}>

      {/* ── Logo + greeting ───────────────────────────────────────────────── */}
      <NavLink to="/" className={styles.brand} aria-label={`${APP_NAME} home`}>
        {/* Light version of the logo (made from 414.png) for the charcoal sidebar. */}
        <img className={styles.logoIcon} src="/logo-light.png" alt="" />
      </NavLink>
      <p className={styles.dear}>Dear, {DEV_USER.name}.</p>

      {/* ── Navigation ────────────────────────────────────────────────────── */}
      <nav className={styles.nav} aria-label="Main navigation">
        {NAV_ITEMS.map((item) => <SidebarLink key={item.to} {...item} />)}
      </nav>

      {/* ── Profile + Settings ────────────────────────────────────────────── */}
      <nav className={styles.footerNav} aria-label="Profile and settings">
        {SIDEBAR_FOOTER_ITEMS.map((item) => <SidebarLink key={item.label} {...item} />)}
      </nav>

    </aside>
  );
}
