import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { elections } from '../../../../../data/elections';
import { australianMemberIds, getAustralianMember } from '../../../../../data/elections/australia/members';
import { buildPassagePartyComparisons, summarizePassagePartyAlignment } from '../../../../../data/legislative-party-alignment';
import { getLegislativeVoteElection, getLegislativeVoteSource, getMemberLegislativeVotes } from '../../../../../data/legislative-votes';
import { enactedLawIds, enactedLawPath, getEnactedLaw } from '../../victoria-2026/enacted-law-areas';
import MemberVoteTable, { type MemberVoteTableRow } from '../../../../../components/elections/MemberVoteTable';

type MemberPageProps = { params: Promise<{ memberId: string }> };

const { precedingTerm } = elections['victoria-2026'];
const voteElection = getLegislativeVoteElection(precedingTerm.jurisdiction, precedingTerm.electionOn);
const partyComparisons = voteElection && buildPassagePartyComparisons(voteElection);
const enactedLaws = enactedLawIds.map(id => ({ id, ...getEnactedLaw(id) }))
  .sort((left, right) => right.enactedOn.localeCompare(left.enactedOn));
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
  const rows: MemberVoteTableRow[] = laws.map(({ id, title }) => {
    const actVotes = votesByAct.get(id);
    const comparisons = actVotes.flatMap(({ divisionId }) => {
      const comparison = partyComparisons?.get(divisionId)?.get(member.id);
      return comparison ? [comparison] : [];
    });

    return {
      id,
      title,
      href: enactedLawPath(id),
      alignment: summarizePassagePartyAlignment(comparisons),
      votes: actVotes.map(({ divisionId, division, vote }) => ({
        divisionId,
        vote,
        stage: division.stage,
        source: getLegislativeVoteSource(voteElection, division.chamber, division.page),
      })),
      comparisons: comparisons.map(comparison => {
        const division = voteElection.divisions[comparison.divisionId];
        return {
          ...comparison,
          source: getLegislativeVoteSource(voteElection, division.chamber, division.page),
        };
      }),
    };
  });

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
        <MemberVoteTable
          key={member.id}
          rows={rows}
          labelledBy="enacted-law-votes"
          alignmentDescription="Party alignment uses passage votes and compares the member with at least two other voters from the same party on the sitting date."
        />
      </section>
    </main>
  );
}
