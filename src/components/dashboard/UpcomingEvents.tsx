// [NOMO-CHANGEPOINT] Phase 6: replace empty state with real calendar events.
// Hook to add: useQuery(['events','upcoming'], fetchUpcomingEvents)
// Spec 05.2: each row shows event title, date, optional person, category.
// Clicking an event must navigate to its calendar record.
import { CalendarDays } from 'lucide-react';
import styles from './widgets.module.css';

export default function UpcomingEvents() {
  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>
          <CalendarDays size={15} className={styles.panelIcon} aria-hidden="true" />
          Upcoming Events
        </h2>
      </div>

      {/* [NOMO-CHANGEPOINT] Phase 6: map over real events here */}
      <div className={styles.empty}>
        <CalendarDays size={34} className={styles.emptyIcon} aria-hidden="true" />
        <p className={styles.emptyText}>No upcoming events</p>
        <p className={styles.emptyHint}>Events from your calendar will show here</p>
      </div>
    </div>
  );
}
