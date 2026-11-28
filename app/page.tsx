import Link from 'next/link';
import type { CSSProperties } from 'react';
import comparison from '../data/victoria-2026.json';
import { victorian2026Winner } from '../data/election-results';
import styles from './page.module.css';

const partyColours = {
  Labor: '#c22430',
  'Liberal-National Party Coalition': '#2364b3',
  Greens: '#218039',
  'One Nation': '#cc5b09',
};

const elections: { name: string; date: string; href: string; winner?: keyof typeof partyColours }[] = [
  {
    name: 'Victorian state election',
    date: comparison.electionDateSupplied,
    href: '/elections/victoria-2026/',
    winner: victorian2026Winner,
  },
];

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
        {elections.map(({ name, date, href, winner }) => (
          <li key={href}>
            <Link
              className={styles.tile}
              href={href}
              style={winner ? { '--tile-end-colour': partyColours[winner] } as CSSProperties : undefined}
            >
              <div className={styles.tileMeta}>
                <time dateTime={date}>{electionDate.format(new Date(date))}</time>
                {winner && <span className={styles.winner}>{winner === 'Liberal-National Party Coalition' ? 'LNP Coalition' : winner}</span>}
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
