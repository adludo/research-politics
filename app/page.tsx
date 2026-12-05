import Link from 'next/link';
import type { CSSProperties } from 'react';
import { electionPath, elections } from '../data/elections';
import styles from './page.module.css';

const electionDate = new Intl.DateTimeFormat('en-AU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export default function Home() {
  return (
    <main id="main" className={styles.home}>
      <h1>Elections</h1>
      <ul className={styles.elections}>
        {Object.entries(elections).map(([slug, { name, date, winner }]) => (
          <li key={slug}>
            <Link
              className={styles.tile}
              href={electionPath(slug)}
              style={winner ? { '--tile-end-colour': winner.colour } as CSSProperties : undefined}
            >
              <div className={styles.tileMeta}>
                <time dateTime={date}>{electionDate.format(new Date(date))}</time>
                {winner && <span className={styles.winner}>{winner.shortName}</span>}
              </div>
              <span className={styles.name}>{name}</span>
              <span className={styles.arrow} aria-hidden="true">→</span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/budgets/victoria/" className={styles.budgetLink}>Victorian state budget</Link>
    </main>
  );
}
