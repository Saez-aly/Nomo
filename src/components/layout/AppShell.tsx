// [NOMO-UI] AppShell wraps every page from Phase 2 onwards.
// Desktop: sidebar on left + content on right.
// Mobile: top bar + content + fixed bottom nav.
// [NOMO-CHANGEPOINT] Phase 9: accept theme/background props here.
import { type ReactNode } from 'react';
import Sidebar from './Sidebar';
import MobileNav from './MobileNav';
import styles from './AppShell.module.css';

interface Props {
  children: ReactNode;
}

export default function AppShell({ children }: Props) {
  return (
    <div className={styles.shell}>
      {/* Desktop sidebar — hidden on mobile via CSS */}
      <Sidebar />

      {/* Main area: mobile top bar + scrollable content */}
      <div className={styles.main}>
        {/* Mobile header + bottom nav — hidden on desktop via CSS */}
        <MobileNav />

        <main className={styles.content}>
          {children}
        </main>
      </div>
    </div>
  );
}
