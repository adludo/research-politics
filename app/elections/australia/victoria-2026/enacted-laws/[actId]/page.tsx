import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { electionPath, elections } from '../../../../../../data/elections';
import { enactedLawIds, formatAssentDate, getEnactedLaw } from '../../enacted-law-areas';
import ActPassageVotes from '../ActPassageVotes';
import styles from '../enacted-laws.module.css';

const electionSlug = 'victoria-2026';
const election = elections[electionSlug];

type ActPageProps = { params: Promise<{ actId: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return enactedLawIds.map(actId => ({ actId }));
}

export async function generateMetadata({ params }: ActPageProps): Promise<Metadata> {
  const { actId } = await params;
  const act = getEnactedLaw(actId);
  if (!act) notFound();
  return { title: act.title, description: act.summary };
}

export default async function EnactedLawPage({ params }: ActPageProps) {
  const { actId } = await params;
  const act = getEnactedLaw(actId);
  if (!act) notFound();

  return (
    <main id="main" className="content-page" tabIndex={-1}>
      <Link href={`${electionPath(electionSlug)}#enacted-laws`} className="back-link">Back to the election comparison</Link>
      <h1>{act.title}</h1>
      <p className={styles.metadata}>
        Act ID {actId} · No. {act.citation} · Royal Assent{' '}
        <a href={act.assentSource.url}>
          <time dateTime={act.enactedOn}>{formatAssentDate(act.enactedOn)}</time>
        </a>
      </p>
      <section className={`surface-card ${styles.details}`} aria-labelledby="act-details">
        <h2 id="act-details">What the Act changed</h2>
        <p>{act.details}</p>
        <a href={act.textUrl}>Read the Act as passed</a>
      </section>
      <ActPassageVotes actId={actId} term={election.precedingTerm} />
    </main>
  );
}
