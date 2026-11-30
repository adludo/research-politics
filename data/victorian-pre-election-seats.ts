import { getSeatHoldings, victoria2022SeatHistory } from './seat-history';

const history = victoria2022SeatHistory;
const lastDay = new Date(history.parliamentExpiredOn);
lastDay.setUTCDate(lastDay.getUTCDate() - 1);

export const seatSnapshotDate = lastDay.toISOString().slice(0, 10);

const affiliations = {
  labor: { label: 'Labor', colour: '#c22430' },
  liberal: { label: 'Liberal', colour: '#2364b3' },
  nationals: { label: 'Nationals', colour: '#167583' },
  greens: { label: 'Greens', colour: '#5b8a16' },
  independent: { label: 'Independent', colour: '#8052ab' },
  vacant: { label: 'Vacant', colour: '#858b96' },
  pending: { label: 'Pending', colour: '#858b96' },
  other: { label: 'Other', colour: '#858b96' },
} as const;

type Affiliation = keyof typeof affiliations;

export interface DistrictSeat {
  label: string;
  colour: string;
  member?: string;
  source?: string;
}

const latestSources = new Map(
  history.changes.filter(change => change.effectiveOn <= seatSnapshotDate)
    .map(change => [change.seatId, history.sources[change.sourceId as keyof typeof history.sources]]),
);

const recordedSeats: Readonly<Record<string, { chamber: string; resultUrl?: string }>> = history.seats;
const usedAffiliations = new Set<Affiliation>();

export const preElectionDistrictSeats: Readonly<Record<string, DistrictSeat>> = Object.fromEntries(
  getSeatHoldings(history, seatSnapshotDate).filter(seat => seat.chamber === 'assembly').map(seat => {
    const party = seat.holder?.partyId ?? seat.status;
    const affiliation = Object.hasOwn(affiliations, party) ? party as Affiliation : 'other';
    usedAffiliations.add(affiliation);

    return [seat.electorate, {
      ...affiliations[affiliation],
      member: seat.holder?.member,
      source: latestSources.get(seat.seatId) ?? recordedSeats[seat.seatId]?.resultUrl,
    }];
  }),
);

export const preElectionSeatLegend = (Object.keys(affiliations) as Affiliation[])
  .filter(affiliation => usedAffiliations.has(affiliation))
  .map(affiliation => affiliations[affiliation]);

export const parliamentExpirySource = history.sources['parliament-expiry'];
