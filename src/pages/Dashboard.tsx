// [NOMO-UI] Main dashboard page. Replaces StatusPage as the home route.
// [NOMO-CHANGEPOINT] Phases 3-8: pass real counts to each CategoryCard
// once the matching data models and hooks are built.
import { Utensils, Heart, Gift, Activity, FileText, Images } from 'lucide-react';
import Greeting        from '../components/dashboard/Greeting';
import CategoryCard    from '../components/dashboard/CategoryCard';
import RecentNotes     from '../components/dashboard/RecentNotes';
import UpcomingEvents  from '../components/dashboard/UpcomingEvents';
import QuickReminders  from '../components/dashboard/QuickReminders';
import { useNotesSummary } from '../hooks/useNotes';
import styles          from './Dashboard.module.css';

// [NOMO-CONFIG] Category cards shown on the dashboard.
// count is undefined until the data model for that phase is built.
// A dash (—) renders instead of a number, which is architecturally honest.
const CATEGORIES = [
  { label: 'Foods',         icon: Utensils,  to: '/foods'     },
  { label: 'Her Favorites', icon: Heart,     to: '/favorites' },
  { label: 'Gift Ideas',    icon: Gift,      to: '/gifts'     },
  { label: 'Cycle Tracker', icon: Activity,  to: '/cycle'     },
  { label: 'Notes',         icon: FileText,  to: '/notes'     },
  { label: 'Album',         icon: Images,    to: '/album'     },
] as const;

export default function Dashboard() {
  // Spec 03.3: counts come from the records, never stored separately.
  // Shows — while loading or if the server is unreachable.
  const { data: notesSummary } = useNotesSummary();
  const counts: Record<string, number | undefined> = {
    '/notes': notesSummary?.total,
    // [NOMO-CHANGEPOINT] Phases 4–8: add '/foods', '/gifts', … counts here.
  };

  return (
    <div className={styles.page}>

      {/* Greeting + date */}
      <Greeting />

      {/* Six category cards */}
      <section className={styles.categorySection} aria-label="Categories">
        <div className={styles.categoryGrid}>
          {CATEGORIES.map((cat) => (
            <CategoryCard key={cat.label} {...cat} count={counts[cat.to]} />
          ))}
        </div>
      </section>

      {/* Three info panels */}
      <section className={styles.panels} aria-label="Dashboard panels">
        <RecentNotes />
        <div className={styles.sideStack}>
          <UpcomingEvents />
          <QuickReminders />
        </div>
      </section>

    </div>
  );
}
