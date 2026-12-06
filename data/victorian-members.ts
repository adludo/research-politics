import seatHistory from './elections/australia/victoria/victoria-2022/seat-history.json';
import members from './elections/australia/victoria/victoria-2026/legislative-votes/members.json';
import type { SeatHistory, SeatHolder } from './seat-history';
import { electionPath } from './elections';

interface RecordedAffiliation {
  party: string;
  source?: string;
}

const partyNames: Readonly<Record<string, string>> = seatHistory.parties;
const sources: Readonly<Record<string, string>> = seatHistory.sources;
const affiliations = new Map<string, RecordedAffiliation>();

function recordAffiliation(holder: SeatHolder | null, source?: string) {
  if (holder) affiliations.set(holder.member.toLowerCase(), { party: partyNames[holder.partyId], source });
}

const seats: SeatHistory['seats'] = seatHistory.seats;
for (const seat of Object.values(seats)) {
  recordAffiliation(seat.elected, seat.resultUrl);
}
// Changes are chronological. A departure leaves the member's last affiliation on record.
for (const change of seatHistory.changes) {
  recordAffiliation(change.holder, sources[change.sourceId]);
}

export const victorianMemberIds = members.map(member => member.member_id);
const membersById = new Map(members.map(member => [member.member_id, member]));
const memberIdsByName = new Map(members.map(member => [member.name.toLowerCase(), member.member_id]));

export function getVictorianMember(id: string) {
  const member = membersById.get(id);
  if (!member) return undefined;

  return { name: member.name, affiliation: affiliations.get(member.name.toLowerCase()) };
}

export function victorianMemberPath(id: string) {
  return `${electionPath('victoria-2026')}members/${id}/`;
}

export function victorianMemberPathByName(name: string) {
  const id = memberIdsByName.get(name.toLowerCase());
  return id ? victorianMemberPath(id) : undefined;
}
