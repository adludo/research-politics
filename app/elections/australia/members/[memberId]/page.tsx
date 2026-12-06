import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { elections } from '../../../../../data/elections';
import { australianMemberIds, getAustralianMember } from '../../../../../data/elections/australia/members';
import { buildPassagePartyComparisons, summarizePassagePartyAlignment } from '../../../../../data/legislative-party-alignment';
import { getLegislativeVoteElection, getLegislativeVoteSource, getMemberLegislativeVotes } from '../../../../../data/legislative-votes';
import { enactedLawIds, enactedLawPath, getEnactedLaw } from '../../victoria-2026/enacted-law-areas';
import styles from './member.module.css';

type MemberPageProps = { params: Promise<{ memberId: string }> };

const { precedingTerm } = elections['victoria-2026'];
const voteElection = getLegislativeVoteElection(precedingTerm.jurisdiction, precedingTerm.electionOn);
const partyComparisons = voteElection && buildPassagePartyComparisons(voteElection);
const enactedLaws = enactedLawIds.map(id => ({ id, ...getEnactedLaw(id) }))
  .sort((left, right) => right.enactedOn.localeCompare(left.enactedOn));
const voteStages: Readonly<Record<string, { code: string; label: string }>> = {
  'first-reading': { code: '1R', label: 'First reading' },
  'second-reading': { code: '2R', label: 'Second reading' },
  'third-reading': { code: '3R', label: 'Third reading' },
  'second-and-third-reading': { code: '2R+3R', label: 'Combined second and third reading' },
  amendment: { code: 'AM', label: 'Amendment' },
  'consideration-in-detail': { code: 'CD', label: 'Consideration in detail' },
  committee: { code: 'CM', label: 'Committee' },
  procedure: { code: 'PR', label: 'Procedure' },
  'bill-passage': { code: 'BP', label: 'Motion to pass the bill' },
};
const alignmentLabels = {
  with: 'With party majority',
  against: 'Against party majority',
  mixed: 'Mixed',
  unclear: 'No clear comparison',
  independent: 'Independent',
  'no-passage-vote': 'No recorded passage vote',
};

export const dynamicParams = false;
export const generateStaticParams = () => australianMemberIds.map(memberId => ({ memberId }));

async function loadMember(params: MemberPageProps['params']) {
  const { memberId } = await params;
  const member = getAustralianMember(memberId);
  if (!member) notFound();
  return { ...member, id: memberId };
}

export async function generateMetadata({ params }: MemberPageProps): Promise<Metadata> {
  return { title: (await loadMember(params)).name };
}

export default async function MemberPage({ params }: MemberPageProps) {
  const member = await loadMember(params);
  const votes = voteElection ? getMemberLegislativeVotes(voteElection, member.id) : [];
  const votesByAct = Map.groupBy(votes, ({ actId }) => actId);
  const laws = enactedLaws.filter(({ id }) => votesByAct.has(id));

  return (
    <main id="main" className="content-page" tabIndex={-1}>
      <h1>{member.name}</h1>
      <p>
        Last recorded party affiliation ·{' '}
        {member.source ? <a href={member.source}>{member.partyName}</a> : member.partyName ?? 'Unavailable'}
      </p>
      <section className="surface-card" aria-labelledby="enacted-law-votes">
        <h2 id="enacted-law-votes">Enacted laws voted on</h2>
        <p>Recorded votes in Victoria’s 60th Parliament, including votes on amendments and passage.</p>
        {laws.length ? (
          <>
            <p className={styles.voteKey} id="vote-stage-key">
              <strong>Vote key</strong>
              {Object.values(voteStages).map(({ code, label }) => <span key={code}>{code} · {label}</span>)}
            </p>
            <p id="party-alignment-key">
              Party alignment uses passage votes and compares the member with at least two other voters from the same party on the sitting date.
            </p>
            <table className={styles.votes} aria-labelledby="enacted-law-votes" aria-describedby="vote-stage-key party-alignment-key">
              <colgroup><col className={styles.actColumn} /><col /><col className={styles.alignmentColumn} /></colgroup>
              <thead>
                <tr><th scope="col">Act</th><th scope="col">Vote</th><th scope="col">Party alignment</th></tr>
              </thead>
              <tbody>
                {laws.map(({ id, title }) => {
                  const actVotes = votesByAct.get(id);
                  const comparisons = actVotes.flatMap(({ divisionId }) => {
                    const comparison = partyComparisons?.get(divisionId)?.get(member.id);
                    return comparison ? [comparison] : [];
                  });
                  const alignment = summarizePassagePartyAlignment(comparisons);
                  return (
                    <tr key={id}>
                      <th scope="row">
                        <Link className={styles.actTitle} href={enactedLawPath(id)} title={title} prefetch={false}>
                          <span>{title}</span>
                        </Link>
                      </th>
                      <td>
                        <ul className={styles.voteList}>
                          {actVotes.map(({ divisionId, division, vote }) => {
                            const source = getLegislativeVoteSource(voteElection, division.chamber, division.page);
                            const choice = vote === 'aye' ? 'Aye' : 'No';
                            const stage = voteStages[division.stage];
                            const stageLabel = stage?.label ?? division.stage.replaceAll('-', ' ');
                            const label = <>{choice} · {stage ? <abbr title={stageLabel}>{stage.code}</abbr> : stageLabel}</>;
                            return (
                              <li key={divisionId}>
                                {source ? <a href={source} aria-label={`${choice} · ${stageLabel}`}>{label}</a> : label}
                              </li>
                            );
                          })}
                        </ul>
                      </td>
                      <td className={styles.alignment}>
                        <strong>{alignmentLabels[alignment]}</strong>
                        {comparisons.some(({ peers }) => peers) && (
                          <ul className={styles.voteList} aria-label="Recorded votes by party colleagues">
                            {comparisons.map(({ divisionId, alignment: comparisonAlignment, peers }) => {
                              const division = voteElection.divisions[divisionId];
                              const source = getLegislativeVoteSource(voteElection, division.chamber, division.page);
                              const tally = peers ? `${peers.aye} Aye · ${peers.no} No` : alignmentLabels[comparisonAlignment];
                              return <li key={divisionId}>{source ? <a href={source}>{tally}</a> : tally}</li>;
                            })}
                          </ul>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </>
        ) : <p>No recorded votes on enacted laws for this member.</p>}
      </section>
    </main>
  );
}
