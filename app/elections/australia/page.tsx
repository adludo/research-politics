import type { Metadata } from 'next';
import Link from 'next/link';
import ElectionTiles from '../../../components/elections/ElectionTiles';
import { electionPath, elections } from '../../../data/elections';
import styles from '../elections.module.css';

export const metadata: Metadata = { title: 'Australian elections' };

const entries = Object.entries(elections).map(([slug, election]) => ({ ...election, href: electionPath(slug) }));

export default function AustralianElectionsPage() {
  const national = entries.filter(election => election.country === 'australia' && election.level === 'national');
  return (
    <main id="main" className={styles.directory} tabIndex={-1}>
      <Link href="/elections/" className="back-link">All elections</Link>
      <h1>Australian elections</h1>
      <div className={styles.electionGroups}>
        <section aria-labelledby="state-elections">
          <h2 id="state-elections">State elections</h2>
          <ElectionTiles items={entries.filter(election => election.country === 'australia' && election.level === 'state')} />
        </section>
        <section aria-labelledby="national-elections">
          <h2 id="national-elections">National elections</h2>
          {national.length ? <ElectionTiles items={national} /> : <p>No national elections are listed yet.</p>}
        </section>
      </div>
    </main>
  );
}
