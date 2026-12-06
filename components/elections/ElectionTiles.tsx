import Link from 'next/link';
import type { CSSProperties } from 'react';
import type { ElectionParty } from './types';
import styles from '../../app/elections/elections.module.css';

interface ElectionTile {
  name: string;
  href: string;
  date?: string;
  winner?: ElectionParty;
}

const electionDate = new Intl.DateTimeFormat('en-AU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export default function ElectionTiles({ items }: { items: readonly ElectionTile[] }) {
  return (
    <ul className={styles.elections}>
      {items.map(({ name, date, href, winner }) => (
        <li key={href}>
          <Link
            className={styles.tile}
            href={href}
            style={winner ? { '--tile-end-colour': winner.colour } as CSSProperties : undefined}
          >
            {(date || winner) && (
              <div className={styles.tileMeta}>
                {date && <time dateTime={date}>{electionDate.format(new Date(date))}</time>}
                {winner && <span className={styles.winner}>{winner.label}</span>}
              </div>
            )}
            <span className={styles.name}>{name}</span>
            <span className={styles.arrow} aria-hidden="true">→</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
