// [NOMO-UI] Main dashboard page.
// Desktop + tablet (desktop reference image, 2026-12-12), one layout from 769px up:
//   greeting | search
//   album picture (hero)          | Upcoming Events
//   Food · Favorites · Gift ideas · Cycle tracker · Notes
//   Recent Notes                  | Quick Reminders
// Mobile: greeting → album box → Quick access → Upcoming Events → Recent Notes → Quick Reminders.
//   (Same components; Dashboard.module.css places them per screen size.)
// [NOMO-CHANGEPOINT] Phases 5-8: pass real counts to each CategoryCard
// once the matching data models and hooks are built (Notes, Foods, Favorites done).
import { Utensils, Heart, Gift, Droplet, FileText } from 'lucide-react';
import DesktopSearch   from '../components/layout/DesktopSearch';
import Greeting        from '../components/dashboard/Greeting';
import CategoryCard    from '../components/dashboard/CategoryCard';
import AlbumPreview    from '../components/dashboard/AlbumPreview';
import RecentNotes     from '../components/dashboard/RecentNotes';
import UpcomingEvents  from '../components/dashboard/UpcomingEvents';
import QuickReminders  from '../components/dashboard/QuickReminders';
import { useNotesSummary } from '../hooks/useNotes';
import { useFoodsSummary } from '../hooks/useFoods';
import { useFavoritesSummary } from '../hooks/useFavorites';
import { DASHBOARD_IMAGES } from '../config/nomo';
import styles          from './Dashboard.module.css';

// [NOMO-CONFIG] Category cards shown on the dashboard.
// count is undefined until the data model for that phase is built.
// A dash (—) renders instead of a number, which is architecturally honest.
// unit = word after the number.
// size (mobile only): 3 small on top, 2 large below.
// filled = solid icon; image = picture (DASHBOARD_IMAGES in src/config/nomo.ts).
// (The album is the large picture above these cards on desktop, its own box on mobile.)
const CATEGORIES = [
  { label: 'Foods',         icon: Utensils, to: '/foods',     unit: ['item', 'items'],    size: 'small', image: DASHBOARD_IMAGES.foods },
  { label: 'Favorites',     icon: Heart,    to: '/favorites', unit: ['item', 'items'],    size: 'small', image: DASHBOARD_IMAGES.favorites, filled: true },
  { label: 'Gift ideas',    icon: Gift,     to: '/gifts',     unit: ['idea', 'ideas'],    size: 'small', image: DASHBOARD_IMAGES.gifts },
  { label: 'Cycle tracker', icon: Droplet,  to: '/cycle',                                 size: 'large', image: DASHBOARD_IMAGES.cycle, filled: true },
  { label: 'Notes',         icon: FileText, to: '/notes',     unit: ['entry', 'entries'], size: 'large', image: DASHBOARD_IMAGES.notes },
] as const;

export default function Dashboard() {
  // Spec 03.3: counts come from the records, never stored separately.
  // Shows — while loading or if the server is unreachable.
  const { data: notesSummary } = useNotesSummary();
  const { data: foodsSummary } = useFoodsSummary();
  const { data: favoritesSummary } = useFavoritesSummary();
  const counts: Record<string, number | undefined> = {
    '/notes':     notesSummary?.total,
    '/foods':     foodsSummary?.total,
    '/favorites': favoritesSummary?.total,
    // [NOMO-CHANGEPOINT] Phases 5–8: add '/gifts', … counts here.
  };

  return (
    <div className={styles.page}>

      {/* Greeting (+ desktop: search on the right) */}
      <header className={styles.slotGreeting}>
        <Greeting />
        <DesktopSearch />
      </header>

      {/* Album: hero picture on desktop, photo box on mobile */}
      <div className={styles.slotAlbum}><AlbumPreview /></div>

      <div className={styles.slotEvents}><UpcomingEvents /></div>

      {/* Category cards ("Quick access" on mobile) */}
      <section className={styles.categorySection} aria-labelledby="quick-access">
        <h2 id="quick-access" className={styles.sectionLabel}>Quick access</h2>
        <div className={styles.categoryGrid}>
          {CATEGORIES.map((cat) => (
            <CategoryCard key={cat.label} {...cat} count={counts[cat.to]} />
          ))}
        </div>
      </section>

      <div className={styles.slotRecent}><RecentNotes /></div>
      <div className={styles.slotReminders}><QuickReminders /></div>

    </div>
  );
}
