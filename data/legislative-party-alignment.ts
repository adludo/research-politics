import type { LegislativeVoteElection } from './legislative-votes';

type Alignment = 'with' | 'against' | 'unclear' | 'independent';
type VoteTally = { aye: number; no: number };

interface PassageComparison {
  divisionId: string;
  alignment: Alignment;
  peers?: VoteTally;
}

export function buildPassagePartyComparisons(election: LegislativeVoteElection) {
  const members = new Map(election.members.map(member => [member.id, member]));
  const divisionIds = new Set(Object.values(election.acts)
    .flatMap(act => Object.values(act.passage).flatMap(passage => passage.divisionIds)));
  const comparisons = new Map<string, Map<string, PassageComparison>>();

  for (const divisionId of divisionIds) {
    const division = election.divisions[divisionId];
    const { ayes, noes } = election.rollCalls[division.rollCall];
    const votes = new Map([
      ...ayes.map(id => [id, 'aye'] as const),
      ...noes.map(id => [id, 'no'] as const),
    ]);
    const partyByMember = new Map<string, string>();
    const totalsByParty = new Map<string, VoteTally>();

    for (const [id, vote] of votes) {
      const member = members.get(id);
      if (member?.chamber !== division.chamber) continue;

      const affiliation = member.partyAffiliations.findLast(({ effective_on }) => effective_on <= division.sittingOn);
      if (!affiliation) continue;

      const party = affiliation.party_id;
      partyByMember.set(id, party);
      const totals = totalsByParty.get(party) ?? { aye: 0, no: 0 };
      totals[vote]++;
      totalsByParty.set(party, totals);
    }

    const byMember = new Map<string, PassageComparison>();
    for (const [id, vote] of votes) {
      const party = partyByMember.get(id);
      if (!party) {
        byMember.set(id, { divisionId, alignment: 'unclear' });
        continue;
      }
      if (party === 'independent' || party.startsWith('independent-')) {
        byMember.set(id, { divisionId, alignment: 'independent' });
        continue;
      }

      const totals = totalsByParty.get(party);
      const peers = { ...totals, [vote]: totals[vote] - 1 };
      const alignment = peers.aye + peers.no < 2 || peers.aye === peers.no
        ? 'unclear'
        : peers[vote] > peers[vote === 'aye' ? 'no' : 'aye'] ? 'with' : 'against';
      byMember.set(id, { divisionId, alignment, peers });
    }
    comparisons.set(divisionId, byMember);
  }

  return comparisons;
}

export function summarizePassagePartyAlignment(passages: readonly PassageComparison[]) {
  if (!passages.length) return 'no-passage-vote';

  const alignments = new Set(passages.map(({ alignment }) => alignment));
  if (alignments.has('with') && alignments.has('against')) return 'mixed';
  if (alignments.has('with')) return 'with';
  if (alignments.has('against')) return 'against';
  return alignments.has('unclear') ? 'unclear' : 'independent';
}
