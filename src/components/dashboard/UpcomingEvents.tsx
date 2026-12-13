// [NOMO-CHANGEPOINT] Phase 6: replace empty state with real calendar events.
// Spec 05.2: each row shows event title, date, optional person, category.
// Clicking an event must navigate to its calendar record.
// (D-010: the Phase 6 calendar will also show reminders, read from /api/reminders.)
// [NOMO-UI] Mobile: the screen edge crops through this card's lower body on
// purpose (see Dashboard.module.css). Phase 6 rows must keep that in mind.
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays } from 'lucide-react';
import styles from './widgets.module.css';

export default function UpcomingEvents() {
  return (
    <div className={`${styles.panel} ${styles.eventsPanel}`}>
      <div className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>
          <CalendarDays size={15} className={styles.panelIcon} aria-hidden="true" />
          Upcoming Events
        </h2>
        <Link to="/calendar" className={`${styles.panelLink} ${styles.panelLinkArrow}`}>
          View all <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </div>

      <div className={styles.eventsBody}>
        {/* [NOMO-CHANGEPOINT] Phase 6: map over real events here */}
        <div className={styles.empty}>
          <CalendarDays size={34} className={styles.emptyIcon} aria-hidden="true" />
          <div className={styles.emptyTextGroup}>
            <p className={styles.emptyText}>No upcoming events</p>
            <p className={styles.emptyHint}>Your calendar events show here</p>
          </div>
        </div>
      </div>
    </div>
  );
}
