import members from './members.json';
import victoria2022 from './victoria/victoria-2022/seat-history.json';

const partyNamesByJurisdiction: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  [victoria2022.jurisdiction]: victoria2022.parties,
};

const membersById = new Map(members.map(member => [member.member_id, member]));
const membersByName = Map.groupBy(members, member => member.name.toLowerCase());
const names = [...membersByName.keys()]
  .sort((left, right) => right.length - left.length)
  .map(name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

export const australianMemberNamePattern = names.length
  ? new RegExp(`(?<![\\p{L}\\p{N}])(${names.join('|')})(?![\\p{L}\\p{N}])`, 'iu')
  : undefined;

export const australianMemberIds = [...membersById.keys()];

export function australianMemberPath(memberId: string) {
  return `/elections/australia/members/${memberId}/`;
}

export function getAustralianMember(id: string) {
  const member = membersById.get(id);
  if (!member) return undefined;

  const affiliations = member.terms.flatMap(term => {
    const latest = term.party_affiliations.at(-1);
    return latest ? [{ ...latest, jurisdiction: term.term_id.split(':')[0] }] : [];
  });
  const affiliation = affiliations.sort((left, right) => right.effective_on.localeCompare(left.effective_on))[0];
  const partyName = affiliation && (partyNamesByJurisdiction[affiliation.jurisdiction]?.[affiliation.party_id]
    ?? affiliation.party_id.replaceAll('-', ' '));

  return { name: member.name, partyName, source: affiliation?.source_url };
}

export function memberPathByName(name: string) {
  const matches = membersByName.get(name.toLowerCase());
  return matches?.length === 1 ? australianMemberPath(matches[0].member_id) : undefined;
}
