import Link from 'next/link';
import ElectionTiles from '../components/elections/ElectionTiles';
import { electionPath, elections } from '../data/elections';
import electionStyles from './elections/elections.module.css';
import styles from './page.module.css';

const entries = Object.entries(elections).map(([slug, election]) => ({ ...election, href: electionPath(slug) }));

export default function Home() {
  return (
    <main id="main" className={electionStyles.directory} tabIndex={-1}>
      <h1>Elections</h1>
      <ElectionTiles items={entries} />
      <Link href="/budgets/victoria/" className={styles.budgetLink}>Victorian state budget</Link>
    </main>
  );
}
