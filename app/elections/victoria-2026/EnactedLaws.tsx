import ExpandableSection from '../../../components/ui/ExpandableSection';
import { enactedLawAreas } from './enacted-law-areas';
import styles from './election.module.css';

const assentDateFormat = new Intl.DateTimeFormat('en-AU', {
  dateStyle: 'long',
  timeZone: 'UTC',
});

export default function EnactedLaws() {
  return (
    <>
      <p>Victorian Acts that received Royal Assent between the 2022 and 2026 state elections.</p>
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
              <li key={act.citation}>
                <details>
                  <summary>{act.title}</summary>
                  <p className={styles.assentDate}>
                    Royal Assent · <time dateTime={act.enactedOn}>{assentDateFormat.format(new Date(act.enactedOn))}</time>
                  </p>
                  <p>{act.details}</p>
                  <a href={act.textUrl}>Read the Act as passed</a>
                </details>
              </li>
            ))}
          </ul>
        </ExpandableSection>
      ))}
    </>
  );
}
