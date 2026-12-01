import voteData from './legislative-votes.json';

type ChamberId = string;
type Vote = 'aye' | 'no';

interface LegislativeMember {
  id: string;
  name: string;
  chamber: ChamberId;
}

interface ProceedingsReference {
  sittingOn: string;
  page: number;
}

interface Passage extends ProceedingsReference {
  divisionIds: readonly string[];
}

interface LegislativeDivision extends ProceedingsReference {
  chamber: ChamberId;
  stage: string;
  outcome: string;
  motion?: string;
  rollCall: number;
}

interface RollCall {
  // Zero-based positions in this election's members array.
  ayes: readonly number[];
  noes: readonly number[];
}

interface ActVotes {
  passage: Readonly<Record<ChamberId, Passage>>;
  divisionIds: readonly string[];
}

export interface LegislativeVoteElection {
  parliamentNumber: number;
  checkedOn: string;
  legislationPath: string;
  notes: readonly string[];
  sources: Readonly<Record<string, { title: string; url?: string; path?: string }>>;
  members: readonly LegislativeMember[];
  acts: Readonly<Record<string, ActVotes>>;
  divisions: Readonly<Record<string, LegislativeDivision>>;
  rollCalls: readonly RollCall[];
}

const jurisdictions: Readonly<Record<string, {
  elections: Readonly<Record<string, LegislativeVoteElection>>;
}>> = voteData.jurisdictions;

export function getLegislativeVoteElection(jurisdiction: string, electionOn: string): LegislativeVoteElection | undefined {
  return jurisdictions[jurisdiction]?.elections[electionOn];
}

export function getLegislativeVoteSource(election: LegislativeVoteElection, chamber: ChamberId, page: number) {
  const source = election.sources[chamber];
  return source?.url ? `${source.url}#page=${page}` : undefined;
}

/** Returns only the member's recorded votes, optionally restricted to one Act. */
export function getMemberLegislativeVotes(election: LegislativeVoteElection, memberId: string, actId?: string) {
  const ordinal = election.members.findIndex(member => member.id === memberId);
  if (ordinal < 0) return [];

  const voteRecords: { actId: string; divisionId: string; vote: Vote; division: LegislativeDivision }[] = [];
  const actIds = actId === undefined ? Object.keys(election.acts) : [actId];

  for (const id of actIds) {
    for (const divisionId of election.acts[id]?.divisionIds ?? []) {
      const division = election.divisions[divisionId];
      const { ayes, noes } = election.rollCalls[division.rollCall];
      const vote = ayes.includes(ordinal) ? 'aye' : noes.includes(ordinal) ? 'no' : null;
      if (vote) voteRecords.push({ actId: id, divisionId, vote, division });
    }
  }

  return voteRecords;
}
