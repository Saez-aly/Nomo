// [NOMO-UI] Mobile navigation — hidden on desktop via CSS.
// Top bar:    Nomo · Search · ☰ (slide-out menu: Settings)
// Bottom bar: Home · (empty for now) · + (new entry) · Calendar · Me
// [NOMO-CONFIG] Tabs and menu items: src/config/navigation.ts.
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Search, X } from 'lucide-react';
import { MENU_ITEMS, MOBILE_TABS } from '../../config/navigation';
import styles from './MobileNav.module.css';

export default function MobileNav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // Close the menu whenever the page changes.
  useEffect(() => setMenuOpen(false), [location.pathname, location.search]);

  // While open: Esc closes, and the page behind does not scroll.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [menuOpen]);

  return (
    <>
      {/* ── Top bar ───────────────────────────────────────────────────────── */}
      <header className={styles.topBar}>
        <Link to="/" className={styles.topBarLogo}>
          {/* Same light logo as the desktop sidebar; decorative next to the name. */}
          <img className={styles.topBarIcon} src="/logo-light.png" alt="" />
          Nomo
        </Link>
        <span className={styles.spacer} />
        <Link to="/notes" state={{ focusSearch: true }} className={styles.topBarBtn} aria-label="Search">
          <Search size={20} aria-hidden="true" />
        </Link>
        <button type="button" className={styles.topBarBtn} aria-label="Open menu"
          aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen(true)}>
          <Menu size={22} aria-hidden="true" />
        </button>
      </header>

      {/* ── ☰ menu: every section ─────────────────────────────────────────── */}
      {menuOpen && (
        <>
          <div className={styles.overlay} onClick={() => setMenuOpen(false)} aria-hidden="true" />
          <aside id="mobile-menu" className={styles.drawer} role="dialog" aria-modal="true" aria-label="Menu">
            <div className={styles.drawerHead}>
              <span className={styles.topBarLogo}>Nomo</span>
              <button type="button" className={styles.topBarBtn} aria-label="Close menu" onClick={() => setMenuOpen(false)} autoFocus>
                <X size={22} aria-hidden="true" />
              </button>
            </div>
            <nav className={styles.drawerNav} aria-label="Menu">
              {MENU_ITEMS.map(({ to, icon: Icon, label }) => (
                <NavLink key={to} to={to}
                  className={({ isActive }) => [styles.drawerItem, isActive ? styles.drawerItemActive : ''].join(' ')}>
                  <Icon size={18} aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </aside>
        </>
      )}

      {/* ── Bottom tab bar ────────────────────────────────────────────────── */}
      <nav className={styles.bottomNav} aria-label="Mobile navigation">
        {MOBILE_TABS.map((tab, i) => {
          // Empty slot: holds the place so "+" stays in the middle.
          if (!tab) return <span key={`empty-${i}`} className={styles.tab} aria-hidden="true" />;
          const { to, icon: Icon, label, primary, state } = tab;
          return primary ? (
            <Link key={to} to={to} className={styles.addTab} aria-label={label}>
              <span className={styles.addCircle}><Icon size={24} aria-hidden="true" /></span>
            </Link>
          ) : (
            <NavLink key={to} to={to} state={state} end={to === '/'}
              className={({ isActive }) => [styles.tab, isActive ? styles.tabActive : ''].join(' ')}>
              <Icon size={21} aria-hidden="true" />
              <span className={styles.tabLabel}>{label}</span>
            </NavLink>
          );
        })}
      </nav>
    </>
  );
}
