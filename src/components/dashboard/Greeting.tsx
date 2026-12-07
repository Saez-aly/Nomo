// [NOMO-CHANGEPOINT] Phase 13: replace 'Dev' with the real authenticated user's name.
// [NOMO-CHANGEPOINT] Phase 9: allow greeting name customisation in settings.
import styles from './widgets.module.css';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatDate(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month:   'long',
    day:     'numeric',
    year:    'numeric',
  });
}

export default function Greeting() {
  return (
    <div className={styles.greeting}>
      <h1 className={styles.greetingHeading}>
        {getGreeting()}, Dev.
      </h1>
      <p className={styles.greetingDate}>{formatDate()}</p>
    </div>
  );
}
