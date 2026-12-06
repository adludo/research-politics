import type { Metadata } from 'next';
import ElectionTiles from '../../components/elections/ElectionTiles';
import styles from './elections.module.css';

export const metadata: Metadata = { title: 'Elections' };

const countries = [{ name: 'Australia', href: '/elections/australia/' }];

export default function ElectionsPage() {
  return (
    <main id="main" className={styles.directory} tabIndex={-1}>
      <h1>Elections</h1>
      <ElectionTiles items={countries} />
    </main>
  );
}
