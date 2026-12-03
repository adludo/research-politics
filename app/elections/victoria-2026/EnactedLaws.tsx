import Link from 'next/link';
import ExpandableSection from '../../../components/ui/ExpandableSection';
import { enactedLawAnchor, enactedLawAreas, enactedLawsPath, formatAssentDate } from './enacted-law-areas';
import styles from './election.module.css';

export default function EnactedLaws() {
  return (
    <>
      <p>Victorian Acts that received Royal Assent between the 2022 and 2026 state elections.</p>
      <p><Link href={enactedLawsPath}>Browse all enacted law details</Link></p>
      {enactedLawAreas.map(({ id, title, acts }, index) => (
        <ExpandableSection
          key={id}
          id={id}
          title={title}
          index={index + 1}
          headingLevel={4}
          description={`${acts.length} ${acts.length === 1 ? 'Act' : 'Acts'}`}
        >
          <ul className={styles.enactedLawList}>
            {acts.map(act => (
              <li key={act.id}>
                <details>
                  <summary>{act.title} <span className={styles.actId}>· {act.id}</span></summary>
                  <p className={styles.assentDate}>
                    Royal Assent · <time dateTime={act.enactedOn}>{formatAssentDate(act.enactedOn)}</time>
                  </p>
                  <p>{act.summary}</p>
                  <Link href={`${enactedLawsPath}#${enactedLawAnchor(act.id)}`} prefetch={false}>
                    View details for Act {act.id}
                  </Link>
                </details>
              </li>
            ))}
          </ul>
        </ExpandableSection>
      ))}
    </>
  );
}
