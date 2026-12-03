import type { Metadata } from 'next';
import Link from 'next/link';
import BackToTop from '../../../../components/ui/BackToTop';
import { enactedLawAnchor, enactedLawAreas, formatAssentDate } from '../enacted-law-areas';
import styles from './enacted-laws.module.css';

export const metadata: Metadata = {
  title: 'Enacted Victorian laws, 2022–2026',
  description: 'Plain-language explanations, Royal Assent dates and official sources for Acts passed between the 2022 and 2026 Victorian state elections.',
};

export default function EnactedLawsPage() {
  return (
    <main id="main" className="content-page" tabIndex={-1}>
      <Link href="/elections/victoria-2026/#enacted-laws" className="back-link">Back to the election comparison</Link>
      <h1>Enacted Victorian laws, 2022–2026</h1>
      <p>These Acts received Royal Assent between the 2022 and 2026 Victorian state elections. The explanations describe each Act as passed.</p>
      <nav className="surface-card" aria-labelledby="law-contents">
        <h2 id="law-contents">Contents</h2>
        <ul className={styles.contents}>
          {enactedLawAreas.map(area => (
            <li key={area.id}><a href={`#${area.id}`}>{area.title}</a></li>
          ))}
        </ul>
      </nav>
      {enactedLawAreas.map(area => (
        <section key={area.id} id={area.id} className={styles.area} aria-labelledby={`${area.id}-heading`}>
          <h2 id={`${area.id}-heading`}>{area.title}</h2>
          {area.acts.map(act => {
            const anchor = enactedLawAnchor(act.id);
            return (
              <article key={act.id} id={anchor} className={`surface-card ${styles.act}`} aria-labelledby={`${anchor}-heading`}>
                <h3 id={`${anchor}-heading`}>{act.title}</h3>
                <p className={styles.metadata}>
                  Act ID {act.id} · No. {act.citation} · Royal Assent{' '}
                  <a href={act.assentSource.url}>
                    <time dateTime={act.enactedOn}>{formatAssentDate(act.enactedOn)}</time>
                  </a>
                </p>
                <p>{act.details}</p>
                <a href={act.textUrl}>Read the Act as passed</a>
              </article>
            );
          })}
        </section>
      ))}
      <BackToTop />
    </main>
  );
}
