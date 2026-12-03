import type { Metadata } from 'next';
import Link from 'next/link';
import { buildDistrictSeatMap } from '../../../data/district-seat-map';
import { victoria2022SeatHistory } from '../../../data/seat-history';
import provisional from '../../../data/seat-history/victoria-2026-provisional.json';
import DistrictMapSnapshots from './DistrictMapSnapshots';
import EnactedLaws from './EnactedLaws';
import { enactedLawAreas } from './enacted-law-areas';
import comparison from '../../../data/victoria-2026.json';
import { victorian2026Winner } from '../../../data/election-results';
import VictorianBudgetChart from '../../../components/budgets/VictorianBudgetChart';
import PolicyComparison from '../../../components/policies/PolicyComparison';
import SourceReference from '../../../components/policies/SourceReference';
import BackToTop from '../../../components/ui/BackToTop';
import ElectionCalendar from '../../../components/ui/ElectionCalendar';
import { CalendarPartyLegend } from '../../../components/ui/AnnouncementDayButton';
import type { CalendarAnnouncement } from '../../../components/ui/CalendarAnnouncementPanel';
import ExpandableSection from '../../../components/ui/ExpandableSection';

import { getPolicyVerification } from './policy-verification';
import styles from './election.module.css';

export const metadata: Metadata = {
  title: '2026 Victorian state election',
  description: 'Enacted Victorian laws, party policies, verification findings and state budget figures for the 2026 state election.',
  robots: { index: false, follow: false },
};

type SourceId = keyof typeof comparison.sources;

function Reference({ sourceId }: { sourceId: SourceId }) {
  return <SourceReference source={comparison.sources[sourceId]} statusLabel="Verification pending" />;
}

function ScopeAndContext() {
  return (
    <div className={styles.context}>
      <ExpandableSection id="scope-heading" title="Scope and context" variant="subtle">
        <p>
          The supplied summary gives an election date of 28 November 2026 and covers
          Labor, the Liberal—National Party Coalition, the Greens and One Nation. It groups
          the Liberals and Nationals as a joint campaign platform. This selection
          and grouping are supplied by the contributor; neither a ranking of the
          leading groups nor current participation has been independently confirmed.
        </p>
        <p>
          The summary describes these as 2026 commitments, including existing
          policies being defended or continued. These classifications still need
          source review. All monetary amounts are Australian dollars.
        </p>
      </ExpandableSection>
    </div>
  );
}

function ProposedPolicies() {
  return (
    <PolicyComparison
      headingLevel={4}
      sections={comparison.sections}
      sources={comparison.sources}
      verificationNotice="Status badges link to the recorded findings for each policy."
      policyVerification={getPolicyVerification()}
    />
  );
}

const policySections = [
  { id: 'enacted-laws', title: 'Enacted laws', areas: enactedLawAreas, Content: EnactedLaws },
  { id: 'proposed-policies', title: 'Proposed policies', areas: comparison.sections, Content: ProposedPolicies },
];

function ElectionPolicies() {
  return policySections.map(({ id, title, Content }) => (
    <section key={id} id={id} className={styles.policySubsection} aria-labelledby={`${id}-heading`}>
      <h3 id={`${id}-heading`}>{title}</h3>
      <Content />
    </section>
  ));
}

function SourceReview() {
  return (
    <>
      <p>
        This comparison draws on a contributor’s 18 November 2026 summary.
        The <a href="https://github.com/adludo/research-politics/blob/d5fb30e8e3c43b6e1e7f8d15fbdfd7d00912883c/data/victoria-2026.json#L5-L346">wiki dataset</a> records
        proxy HTTP 403 errors on 18 November 2026 for all 34 sources checked at the time.
        Citation labels came from the supplied URLs. See the <Link href="/verification/">verification log</Link> for
        later findings and remaining gaps.
      </p>
      <p>
        Before relying on this comparison as a voting guide, check policy wording,
        eligibility, costs, dates and election relevance against the original sources.
        Record each source’s title, publication or update date, access date and relevant section.
        Distinguish new promises from standing platforms and existing programs,
        and independently check announced spending, savings, forecasts and disputed claims.
      </p>
    </>
  );
}

function SuppliedReferences() {
  const sources = ['poll', 'abc', 'labor-plan', 'coalition-plan', 'greens-plan', 'one-plan'] as const;
  return (
    <ul id="campaigns-heading">
      {sources.map(sourceId => <li key={sourceId}><Reference sourceId={sourceId} /></li>)}
    </ul>
  );
}

function StateBudget() {
  return (
    <>
      <p>Victorian general government revenue, expenses, operating results and net debt from 2016–17 to 2025–26.</p>
      <p><Link href="/budgets/victoria/">View annual budget figures and sources</Link></p>
      <VictorianBudgetChart />
    </>
  );
}

function Calendar() {
  const announcementsByDate: Record<string, CalendarAnnouncement[]> = {};
  for (const section of comparison.sections) {
    for (const party of section.parties) {
      for (const claim of party.claims) {
        if (!claim.date?.isAnnouncement) continue;
        (announcementsByDate[claim.date.value] ??= []).push({
          party: party.name,
          area: section.title,
          text: claim.text,
          sourceUrl: claim.date.url,
        });
      }
    }
  }

  return (
    <>
      <p>Outlined dates mark policy announcements.</p>
      <CalendarPartyLegend />
      <ElectionCalendar
        electionDate={comparison.electionDateSupplied}
        earlyVotingDate={comparison.earlyVoting.opens}
        announcementsByDate={announcementsByDate}
      />
      <p><a href={comparison.earlyVoting.sourceUrl}>Victorian Electoral Commission election timetable</a></p>
    </>
  );
}

const victorianSeatPalette = {
  labor: { label: 'Labor', colour: '#c22430' },
  liberal: { label: 'Liberal', colour: '#2364b3' },
  nationals: { label: 'Nationals', colour: '#167583' },
  greens: { label: 'Greens', colour: '#0b882f' },
  independent: { label: 'Independent', colour: '#8052ab' },
  'one-nation-victoria': { label: 'One Nation', colour: '#cc5b09' },
  pending: { label: 'In doubt', colour: '#858b96' },
} as const;

const lastParliamentDay = new Date(victoria2022SeatHistory.parliamentExpiredOn);
lastParliamentDay.setUTCDate(lastParliamentDay.getUTCDate() - 1);
const seatSnapshotDate = lastParliamentDay.toISOString().slice(0, 10);
const beforeElection = buildDistrictSeatMap({
  history: victoria2022SeatHistory,
  on: seatSnapshotDate,
  chamber: 'assembly',
  palette: victorianSeatPalette,
});

const provisionalSnapshot = buildDistrictSeatMap({
  history: provisional,
  on: provisional.asOf.slice(0, 10),
  chamber: 'assembly',
  palette: victorianSeatPalette,
});

const provisionalSeats = Object.fromEntries(Object.values(provisional.seats).map(seat => {
  const mapped = provisionalSnapshot.seats[seat.electorate];
  const leader = 'leadingCandidate' in seat ? seat.leadingCandidate : undefined;
  const leadingParty = leader && provisional.parties[leader.partyId as keyof typeof provisional.parties];
  const detail = seat.elected
    ? `Projected winner: ${mapped.member} · ${mapped.label}`
    : leader ? `In doubt · ${leader.member} (${leadingParty}) ahead` : 'In doubt';

  return [seat.electorate, { ...mapped, detail }];
}));

function ElectoralDistrictMap() {
  const snapshotDate = new Intl.DateTimeFormat('en-AU', { dateStyle: 'long', timeZone: 'UTC' })
    .format(new Date(seatSnapshotDate));
  const provisionalDate = new Intl.DateTimeFormat('en-AU', {
    day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit',
    timeZone: 'Australia/Melbourne', timeZoneName: 'short',
  }).format(new Date(provisional.asOf));

  return (
    <DistrictMapSnapshots
      before={beforeElection}
      provisional={{ ...provisionalSnapshot, seats: provisionalSeats }}
      beforeDescription={<>Colours show who held each district on <time dateTime={seatSnapshotDate}>{snapshotDate}</time>,
        the day before the <a href={victoria2022SeatHistory.sources['parliament-expiry']}>60th Parliament expired</a>.</>}
      provisionalDescription={<>Colours show <a href={provisional.sources['abc-projections']}>ABC News projections</a> as of{' '}
        <time dateTime={provisional.asOf}>{provisionalDate}</time>. Grey districts are in doubt.{' '}
        <a href={provisional.sources['vec-district-results']}>Official count from the Victorian Electoral Commission</a>.</>}
    />
  );
}

const sections = [
  { id: 'calendar', title: 'Calendar', Content: Calendar },
  { id: 'electoral-districts', title: 'Electoral districts', Content: ElectoralDistrictMap },
  { id: 'policies', title: 'Policies', Content: ElectionPolicies, topics: policySections },
  { id: 'state-budget', title: 'State budget', Content: StateBudget },
  { id: 'verification-heading', title: 'Verification and source review', Content: SourceReview, headingId: 'review-heading' },
  { id: 'supplied-references', title: 'Supplied references', Content: SuppliedReferences },
];

export default function VictorianElection() {
  return (
    <main id="main" className="content-page" tabIndex={-1}>
      <Link href="/" className="back-link">Back to the wiki</Link>
      <h1>2026 Victorian state election</h1>
      {victorian2026Winner && <p className={styles.result}><strong>Winner</strong> · {victorian2026Winner}</p>}
      <ScopeAndContext />
      <nav className="surface-card" aria-labelledby="contents-heading">
        <h2 id="contents-heading">Contents</h2>
        <ol className={styles.sectionLinks}>
          {sections.map(({ id, title, topics }) => (
            <li key={id}>
              <a href={`#${id}`}>{title}</a>
              {topics && (
                <ul className={styles.policyLinks}>
                  {topics.map(({ id: topicId, title: topicTitle, areas }) => (
                    <li key={topicId}>
                      <a href={`#${topicId}`}>{topicTitle}</a>
                      <details className={styles.topics}>
                        <summary>Policy areas</summary>
                        <ul>
                          {areas.map(area => (
                            <li key={area.id}><a href={`#${area.id}`}>{area.title}</a></li>
                          ))}
                        </ul>
                      </details>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </nav>
      {sections.map(({ id, title, Content, headingId = `${id}-heading` }, index) => (
        <section key={id} id={id} className={styles.detailSection} aria-labelledby={headingId}>
          <h2 id={headingId} className={styles.sectionHeading}>
            {index + 1}. {title}
          </h2>
          <Content />
        </section>
      ))}
      <BackToTop />
    </main>
  );
}
