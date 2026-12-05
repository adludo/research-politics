import { getLegislativeMinistry, type LegislativeVoteElection } from '../../../../data/legislative-votes';
import { victoria2022SeatHistory, type SeatHolding } from '../../../../data/seat-history';
import { districtCodeAnchor, victorianDistrictCodes } from '../../../../data/victorian-district-codes';
import { victorianSeatPalette } from '../victorian-seat-palette';
import styles from './member-roll-call.module.css';

const nameOrder = new Intl.Collator('en-AU', { sensitivity: 'base' });
const surname = (name: string) => name.match(/(?:\bde\s+)?\S+$/i)?.[0] ?? name;
const districtCodes = new Map(victorianDistrictCodes.map(({ name, code }) => [name, code]));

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

function PartyCode({ id }: { id: string }) {
  return (
    <span className={styles.party}>
      <span className={styles.partyColour} style={{ backgroundColor: partyColours[id] }} aria-hidden="true" />
      <abbr title={partyNames[id]}>{partyCodes[id]}</abbr>
    </span>
  );
}

export default function MemberRollCall({ election, division, seats }: {
  election: LegislativeVoteElection;
  division: LegislativeVoteElection['divisions'][string];
  seats: readonly SeatHolding[];
}) {
  const { ayes, noes } = election.rollCalls[division.rollCall];
  const ayeIds = new Set(ayes);
  const noIds = new Set(noes);
  const seatsByMember = new Map(seats.flatMap(seat => seat.holder ? [[seat.holder.member.toLowerCase(), seat] as const] : []));
  const voters = election.members.filter(member => ayeIds.has(member.id) || noIds.has(member.id))
    .sort((left, right) =>
      nameOrder.compare(surname(left.name), surname(right.name)) || nameOrder.compare(left.name, right.name))
    .map(member => ({ ...member, seat: seatsByMember.get(member.name.toLowerCase()) }));
  const represented = new Set(voters.map(({ seat }) => seat?.holder?.partyId));
  const partyKey = Object.keys(partyCodes).filter(id => represented.has(id))
    .sort((left, right) => nameOrder.compare(partyCodes[left], partyCodes[right]));
  const ministry = getLegislativeMinistry(election, division.sittingOn);

  return (
    <details className={styles.memberVotes}>
      <summary>How members voted</summary>
      <div className={partyKey.length ? styles.rollCallLayout : undefined}>
        {partyKey.length > 0 && (
          <aside className={styles.partyKey} aria-label="Party key">
            <strong>Party key</strong>
            <dl>
              {partyKey.map(id => (
                <div key={id}>
                  <dt><PartyCode id={id} /></dt>
                  <dd>{partyNames[id]}</dd>
                </div>
              ))}
            </dl>
          </aside>
        )}
        <dl className={styles.memberVoteList}>
          {voters.map(({ id, name, seat }) => {
            const electorate = seat?.electorate;
            const code = division.chamber === 'assembly' && electorate ? districtCodes.get(electorate) : undefined;
            const partyId = seat?.holder?.partyId;
            const aye = ayeIds.has(id);
            return (
              <div key={id}>
                <dt>
                  {name}{code && <> <a className={styles.seatCode} href={`#${districtCodeAnchor(code)}`}
                    aria-label={`${code} · ${electorate} in the district name key`}>{code}</a></>}
                  {ministry.memberIds.has(id) && <> <small>· Minister</small></>}
                  {partyId && partyCodes[partyId] && <> <PartyCode id={partyId} /></>}
                </dt>
                <dd className={aye ? styles.voteAye : styles.voteNo}>{aye ? 'Aye' : 'No'}</dd>
              </div>
            );
          })}
        </dl>
      </div>
      {ministry.source && <a href={ministry.source}>Ministry record</a>}
    </details>
  );
}
