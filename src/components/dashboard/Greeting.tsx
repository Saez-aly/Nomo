// Mobile:  "Good evening, Aly." + today's date (one line each: part of the mobile crop math).
// Desktop: "Good evening!" + a subtitle; the name is in the sidebar ("Dear, Aly.").
// [NOMO-CHANGEPOINT] Phase 13: DEV_USER becomes the signed-in user.
// [NOMO-CHANGEPOINT] Phase 9: allow greeting name customisation in settings.
import { DEV_USER } from '../../config/nomo';
import styles from './widgets.module.css';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatDate(): string {
  // Short form on the phone, e.g. "Sun, Dec 13".
  return new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month:   'short',
    day:     'numeric',
  });
}

export default function Greeting() {
  return (
    <div className={styles.greeting}>
      <h1 className={styles.greetingHeading}>
        {getGreeting()}
        <span className={styles.mobileOnly}>, {DEV_USER.name}.</span>
        <span className={styles.desktopOnly}>!</span>
      </h1>
      <p className={`${styles.greetingDate} ${styles.mobileOnly}`}>{formatDate()}</p>
      <p className={`${styles.greetingSub} ${styles.desktopOnly}`}>Here’s a little update on her world</p>
    </div>
  );
}
