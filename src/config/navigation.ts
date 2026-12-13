// [NOMO-CONFIG] App navigation: desktop sidebar sections, mobile ☰ menu,
// and the 5 mobile bottom tabs. Add or reorder items here.
import {
  Utensils, Heart, Gift, Droplet, NotebookPen, Calendar,
  Home, Plus, UserRound, Settings, type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  to: string;
  icon: LucideIcon;
  label: string;
  /** Draw the icon solid instead of outlined (desktop sidebar). */
  filled?: boolean;
  /** Router state passed along (Search asks the Notes page to focus its search box). */
  state?: Record<string, unknown>;
}

/** Mobile ☰ menu. [NOMO-CHANGEPOINT] Phase 9: Settings page (coming soon for now). */
export const MENU_ITEMS: readonly NavItem[] = [
  { to: '/settings', icon: Settings, label: 'Settings' },
];

/** Desktop sidebar, top group (desktop reference image, 2026-12-12).
 *  Calendar is reached from the dashboard's Upcoming Events "View all".
 *  [NOMO-CHANGEPOINT] Phase 8: Album and People get a place here once built. */
export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/',          icon: Home,        label: 'Home',      filled: true },
  { to: '/foods',     icon: Utensils,    label: 'Food'                    },
  { to: '/favorites', icon: Heart,       label: 'Favorites', filled: true },
  { to: '/gifts',     icon: Gift,        label: 'Gifts'                   },
  { to: '/cycle',     icon: Droplet,     label: 'Period',    filled: true },
  { to: '/notes',     icon: NotebookPen, label: 'Notes'                   },
];

/** Desktop sidebar, pinned to the bottom. (Search lives top-right on the dashboard.) */
// [NOMO-CHANGEPOINT] Phase 9: Profile opens the real profile page.
export const SIDEBAR_FOOTER_ITEMS: readonly NavItem[] = [
  { to: '/me',       icon: UserRound, label: 'Profile'  },
  { to: '/settings', icon: Settings,  label: 'Settings' },
];

export interface MobileTab extends NavItem {
  /** The raised round "+" button in the middle. */
  primary?: boolean;
}

/** Mobile bottom bar: [Home] [ empty ] [+] [Calendar] [Me].
 *  null = an empty slot that keeps "+" centred. Search is in the top bar. */
// [NOMO-CHANGEPOINT] Fill the empty slot with a new tab (decided later).
// [NOMO-CHANGEPOINT] Phase 9: Me opens profile and settings.
export const MOBILE_TABS: readonly (MobileTab | null)[] = [
  { to: '/',          icon: Home,      label: 'Home'     },
  null,
  { to: '/notes/new', icon: Plus,      label: 'New entry', primary: true },
  { to: '/calendar',  icon: Calendar,  label: 'Calendar' },
  { to: '/me',        icon: UserRound, label: 'Me'       },
];
