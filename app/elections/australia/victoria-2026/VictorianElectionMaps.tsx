import { buildDistrictSeatMap } from '../../../../data/district-seat-map';
import { victorianSeatPalette } from '../../../../data/elections/australia/victoria/victorian-seat-palette';
import victoria2022SeatHistory from '../../../../data/elections/australia/victoria/victoria-2022/seat-history.json';
import provisional from '../../../../data/elections/australia/victoria/victoria-2026/district-results.json';
import { memberPathByName, victoria2022TermId } from '../../../../data/elections/australia/members';
import DistrictMapSnapshots from './DistrictMapSnapshots';

const lastParliamentDay = new Date(victoria2022SeatHistory.parliamentExpiredOn);
lastParliamentDay.setUTCDate(lastParliamentDay.getUTCDate() - 1);
const seatSnapshotDate = lastParliamentDay.toISOString().slice(0, 10);
const beforeElection = buildDistrictSeatMap({
  history: victoria2022SeatHistory,
  on: seatSnapshotDate,
  chamber: 'assembly',
  palette: victorianSeatPalette,
});

const beforeSeats = Object.fromEntries(Object.entries(beforeElection.seats).map(([district, seat]) => [
  district, { ...seat, memberHref: seat.member ? memberPathByName(victoria2022TermId, seat.member, 'assembly') : undefined },
]));

const provisionalSnapshot = buildDistrictSeatMap({
  history: provisional,
  on: provisional.asOf.slice(0, 10),
  chamber: 'assembly',
  palette: victorianSeatPalette,
});

const provisionalSeats = Object.fromEntries(Object.values(provisional.seats).map(seat => {
  const mapped = provisionalSnapshot.seats[seat.electorate];
  const leader = 'leadingCandidate' in seat ? seat.leadingCandidate : undefined;
  const leadingParty = leader && provisional.parties[leader.partyId as keyof typeof provisional.parties];
  const member = mapped.member ?? leader?.member;
  const detail = seat.elected
    ? { prefix: 'Projected winner: ', suffix: ` · ${mapped.label}` }
    : leader ? { prefix: 'In doubt · ', suffix: ` (${leadingParty}) ahead` } : { prefix: 'In doubt' };

  return [seat.electorate, {
    ...mapped, member, detail,
    memberHref: member ? memberPathByName(victoria2022TermId, member, 'assembly') : undefined,
  }];
}));

const snapshotDate = new Intl.DateTimeFormat('en-AU', { dateStyle: 'long', timeZone: 'UTC' })
  .format(new Date(seatSnapshotDate));
const provisionalDate = new Intl.DateTimeFormat('en-AU', {
  day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit',
  timeZone: 'Australia/Melbourne', timeZoneName: 'short',
}).format(new Date(provisional.asOf));

export default function VictorianElectionMaps({ showResultsSwitch = true }: { showResultsSwitch?: boolean }) {
  return (
    <DistrictMapSnapshots
      before={{ ...beforeElection, seats: beforeSeats }}
      beforeDescription={<>Colours show who held each district on <time dateTime={seatSnapshotDate}>{snapshotDate}</time>,
        the day before the <a href={victoria2022SeatHistory.sources['parliament-expiry']}>60th Parliament expired</a>.</>}
      provisional={showResultsSwitch ? {
        snapshot: { ...provisionalSnapshot, seats: provisionalSeats },
        description: <>Colours show <a href={provisional.sources['abc-projections']}>ABC News projections</a> as of{' '}
          <time dateTime={provisional.asOf}>{provisionalDate}</time>. Grey districts are in doubt.{' '}
          <a href={provisional.sources['vec-district-results']}>Official count from the Victorian Electoral Commission</a>.</>,
      } : undefined}
    />
  );
}
