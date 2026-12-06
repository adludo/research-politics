import members from './members.json';
import victoria2022 from './victoria/victoria-2022/seat-history.json';

export const victoria2022TermId = `${victoria2022.jurisdiction}:${victoria2022.electionOn}`;

const partyNamesByJurisdiction: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  [victoria2022.jurisdiction]: victoria2022.parties,
};

function termSlug(termId: string) {
  return termId.toLowerCase().replace(':', '-');
}

const membersByPath = new Map(members.map(member => [
  `${termSlug(member.term_id)}/${member.member_id}`, member,
]));
const membersByTerm = Map.groupBy(members, member => member.term_id);
const namesByTerm = new Map(Array.from(membersByTerm, ([termId, roster]) => {
  const names = roster.map(member => member.name)
    .sort((left, right) => right.length - left.length)
    .map(name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return [termId, new RegExp(`(?<![\\p{L}\\p{N}])(${names.join('|')})(?![\\p{L}\\p{N}])`, 'iu')];
}));

export const australianMemberParams = members.map(member => ({
  termSlug: termSlug(member.term_id), memberId: member.member_id,
}));

export function australianMemberPath(termId: string, memberId: string) {
  return `/elections/australia/members/${termSlug(termId)}/${memberId}/`;
}

export function getAustralianMember(term: string, id: string) {
  const member = membersByPath.get(`${term}/${id}`);
  if (!member) return undefined;

  const affiliation = member.party_affiliations.at(-1);
  const [jurisdiction, electionOn] = member.term_id.split(':');
  const partyName = affiliation && (partyNamesByJurisdiction[jurisdiction]?.[affiliation.party_id]
    ?? affiliation.party_id.replaceAll('-', ' '));

  return { name: member.name, partyName, source: affiliation?.source_url, electionOn };
}

export function memberPathByName(termId: string, name: string, chamber?: string) {
  const matches = membersByTerm.get(termId)?.filter(member =>
    member.name.toLowerCase() === name.toLowerCase() && (!chamber || member.chamber === chamber));
  return matches?.length === 1 ? australianMemberPath(termId, matches[0].member_id) : undefined;
}

export function memberNamePattern(termId: string) {
  return namesByTerm.get(termId);
}
