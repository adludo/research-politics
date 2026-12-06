import victoria2022SeatHistory from '../../../../../data/elections/australia/victoria/victoria-2022/seat-history.json';
import { getLegislativeMinistry, type LegislativeVoteElection } from '../../../../../data/legislative-votes';
import { australianMemberPath } from '../../../../../data/elections/australia/members';
import type { SeatHolding } from '../../../../../data/seat-history';
import { districtCodeAnchor, victorianDistrictTiles } from '../../../../../data/elections/australia/victoria/victorian-district-tiles';
import { victorianSeatPalette } from '../../../../../data/elections/australia/victoria/victorian-seat-palette';
import MemberVoteList, { type MemberVote } from './MemberVoteList';
import styles from './member-roll-call.module.css';

const nameOrder = new Intl.Collator('en-AU', { sensitivity: 'base' });
const surname = (name: string) => name.match(/(?:\bde\s+)?\S+$/i)?.[0] ?? name;
const districtCodes = new Map(victorianDistrictTiles.map(({ name, code }) => [name, code]));

const partyColours: Readonly<Record<string, string>> = {
  ...Object.fromEntries(Object.entries(victorianSeatPalette).map(([id, party]) => [id, party.colour])),
  'legalise-cannabis': '#568128',
  'shooters-fishers-farmers': '#87603b',
  dlp: '#794028',
  'animal-justice': '#ad285c',
  'one-nation-federal': victorianSeatPalette['one-nation-victoria'].colour,
  'liberal-democrats': '#9b780f',
  libertarian: '#9b780f',
  'independent-liberal': '#616388',
  'family-first-victoria': '#596c85',
};
const partyNames: Readonly<Record<string, string>> = victoria2022SeatHistory.parties;
const partyCodes: Readonly<Record<string, string>> = {
  labor: 'ALP',
  liberal: 'LIB',
  nationals: 'NAT',
  greens: 'GRN',
  'legalise-cannabis': 'LCV',
  'shooters-fishers-farmers': 'SFF',
  dlp: 'DLP',
  'animal-justice': 'AJP',
  'one-nation-federal': 'ON',
  'liberal-democrats': 'LDP',
  libertarian: 'LBT',
  independent: 'IND',
  'independent-liberal': 'IND-LIB',
  'one-nation-victoria': 'ONV',
  'family-first-victoria': 'FFV',
} satisfies Record<keyof typeof victoria2022SeatHistory.parties, string>;

export default function MemberRollCall({ election, division, seats }: {
  election: LegislativeVoteElection;
  division: LegislativeVoteElection['divisions'][string];
  seats: readonly SeatHolding[];
}) {
  const { ayes, noes } = election.rollCalls[division.rollCall];
  const ayeIds = new Set(ayes);
  const noIds = new Set(noes);
  const seatsByMember = new Map(seats.flatMap(seat => seat.holder ? [[seat.holder.member.toLowerCase(), seat] as const] : []));
  const ministry = getLegislativeMinistry(election, division.sittingOn);
  const voters = election.members.filter(member => ayeIds.has(member.id) || noIds.has(member.id))
    .sort((left, right) =>
      nameOrder.compare(surname(left.name), surname(right.name)) || nameOrder.compare(left.name, right.name))
    .map(({ id, name }): MemberVote => {
      const seat = seatsByMember.get(name.toLowerCase());
      const electorate = seat?.electorate;
      const code = division.chamber === 'assembly' && electorate ? districtCodes.get(electorate) : undefined;
      const partyId = seat?.holder?.partyId;
      return {
        id,
        name,
        memberHref: australianMemberPath(election.termId, id),
        vote: ayeIds.has(id) ? 'Aye' : 'No',
        district: code ? { code, name: electorate, href: `#${districtCodeAnchor(code)}` } : undefined,
        partyId: partyId && partyCodes[partyId] ? partyId : undefined,
        isMinister: ministry.memberIds.has(id),
      };
    });
  const represented = new Set(voters.map(({ partyId }) => partyId));
  const parties = Object.keys(partyCodes).filter(id => represented.has(id))
    .sort((left, right) => nameOrder.compare(partyCodes[left], partyCodes[right]))
    .map(id => ({ id, code: partyCodes[id], name: partyNames[id], colour: partyColours[id] }));

  return (
    <details className={styles.memberVotes}>
      <summary>How members voted</summary>
      <MemberVoteList voters={voters} parties={parties} />
      {ministry.source && <a href={ministry.source}>Ministry record</a>}
    </details>
  );
}
