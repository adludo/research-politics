import memberRegister from './elections/australia/members.json';
import actDivisionRows from './elections/australia/victoria/victoria-2026/legislative-votes/act_divisions.json';
import passageRows from './elections/australia/victoria/victoria-2026/legislative-votes/act_passages.json';
import divisionRows from './elections/australia/victoria/victoria-2026/legislative-votes/divisions.json';
import rollCallRows from './elections/australia/victoria/victoria-2026/legislative-votes/roll_calls.json';
import sourceRows from './elections/australia/victoria/victoria-2026/legislative-votes/sources.json';
import termRows from './elections/australia/victoria/victoria-2026/legislative-votes/terms.json';
import ministryData from './elections/australia/victoria/victoria-2026/legislative-ministries.json';

type ChamberId = string;
type Vote = 'aye' | 'no';

interface LegislativeMember {
  id: string;
  name: string;
  chamber: ChamberId;
  partyAffiliations: readonly { effective_on: string; party_id: string }[];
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
  rollCall: string;
}

interface RollCall {
  ayes: readonly string[];
  noes: readonly string[];
}

interface ActVotes {
  passage: Readonly<Record<ChamberId, Passage>>;
  divisionIds: readonly string[];
}

export interface LegislativeVoteElection {
  termId: string;
  parliamentNumber: number;
  checkedOn: string;
  legislationPath: string;
  notes: readonly string[];
  sources: Readonly<Record<string, { title: string; url?: string; path?: string }>>;
  members: readonly LegislativeMember[];
  acts: Readonly<Record<string, ActVotes>>;
  divisions: Readonly<Record<string, LegislativeDivision>>;
  rollCalls: Readonly<Record<string, RollCall>>;
}

const terms = new Map(termRows.map(term => [term.term_id, term]));
const electionCache = new Map<string, LegislativeVoteElection>();
const ministryChanges: Readonly<Record<string, readonly {
  on: string;
  add: readonly string[];
  remove: readonly string[];
  source: string;
}[]>> = ministryData;

function joinElection(term: (typeof termRows)[number]): LegislativeVoteElection {
  const belongsToTerm = (row: { term_id: string }) => row.term_id === term.term_id;

  const sources = Object.fromEntries(sourceRows.filter(belongsToTerm).map(({ term_id, source_id, ...source }) => [
    source_id, source,
  ]));
  const termMembers = memberRegister.flatMap(({ member_id, name, terms: memberTerms }) =>
    memberTerms.filter(belongsToTerm).map(({ chamber, member_key, party_affiliations }) => ({
      member_id, name, chamber, member_key, party_affiliations,
    })),
  );
  const members = termMembers.map(({ member_id, name, chamber, party_affiliations }) => ({
    id: member_id, name, chamber, partyAffiliations: party_affiliations,
  }));
  const memberIds = new Map(termMembers.map(row => [row.member_key, row.member_id]));
  const memberIdForKey = (key: number) => {
    const id = memberIds.get(key);
    if (id === undefined) throw new Error(`Unknown legislative member key ${key} in ${term.term_id}`);
    return id;
  };
  const divisions: Record<string, LegislativeDivision> = Object.fromEntries(
    divisionRows.filter(belongsToTerm).map(row => [row.division_id, {
      chamber: row.chamber,
      sittingOn: row.sitting_on,
      page: row.page,
      stage: row.stage,
      outcome: row.outcome,
      ...(row.motion === undefined ? {} : { motion: row.motion }),
      rollCall: row.roll_call_id,
    }]),
  );

  const rollCalls = Object.fromEntries(
    rollCallRows.filter(belongsToTerm).map(row => [row.roll_call_id, {
      ayes: row.ayes.map(memberIdForKey),
      noes: row.noes.map(memberIdForKey),
    }]),
  );

  const acts = new Map<string, {
    passage: Record<ChamberId, ProceedingsReference & { divisionIds: string[] }>;
    divisionIds: string[];
  }>();
  for (const row of passageRows.filter(belongsToTerm)) {
    const act = acts.get(row.act_id) ?? { passage: {}, divisionIds: [] };
    act.passage[row.chamber] = { sittingOn: row.sitting_on, page: row.page, divisionIds: [] };
    acts.set(row.act_id, act);
  }
  for (const row of actDivisionRows.filter(belongsToTerm).sort((left, right) => left.position - right.position)) {
    const act = acts.get(row.act_id);
    act.divisionIds.push(row.division_id);
    if (row.is_passage) {
      act.passage[divisions[row.division_id].chamber].divisionIds.push(row.division_id);
    }
  }

  return {
    termId: term.term_id,
    parliamentNumber: term.parliament_number,
    checkedOn: term.checked_on,
    legislationPath: term.legislation_path,
    notes: term.notes,
    sources,
    members,
    acts: Object.fromEntries(acts),
    divisions,
    rollCalls,
  };
}

export function getLegislativeVoteElection(jurisdiction: string, electionOn: string): LegislativeVoteElection | undefined {
  const key = `${jurisdiction}:${electionOn}`;
  const term = terms.get(key);
  if (!term) return undefined;

  const cached = electionCache.get(key);
  if (cached) return cached;

  const election = joinElection(term);
  electionCache.set(key, election);
  return election;
}

export function getLegislativeVoteSource(election: LegislativeVoteElection, chamber: ChamberId, page: number) {
  const source = election.sources[chamber];
  return source?.url ? `${source.url}#page=${page}` : undefined;
}

export function getLegislativeMinistry(election: LegislativeVoteElection, sittingOn: string) {
  const memberIds = new Set<string>();
  let source: string | undefined;

  for (const change of ministryChanges[election.termId] ?? []) {
    if (change.on > sittingOn) break;
    for (const id of change.remove) memberIds.delete(id);
    for (const id of change.add) memberIds.add(id);
    source = change.source;
  }

  return { memberIds, source };
}

/** Returns only the member's recorded votes, optionally restricted to one Act. */
export function getMemberLegislativeVotes(election: LegislativeVoteElection, memberId: string, actId?: string) {
  if (!election.members.some(member => member.id === memberId)) return [];

  const voteRecords: { actId: string; divisionId: string; vote: Vote; division: LegislativeDivision }[] = [];
  const actIds = actId === undefined ? Object.keys(election.acts) : [actId];

  for (const id of actIds) {
    for (const divisionId of election.acts[id]?.divisionIds ?? []) {
      const division = election.divisions[divisionId];
      const { ayes, noes } = election.rollCalls[division.rollCall];
      const vote = ayes.includes(memberId) ? 'aye' : noes.includes(memberId) ? 'no' : null;
      if (vote) voteRecords.push({ actId: id, divisionId, vote, division });
    }
  }

  return voteRecords;
}
