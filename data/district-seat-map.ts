import { getSeatHoldings, type SeatHistory } from './seat-history';

interface SeatColour {
  label: string;
  colour: string;
}

export interface DistrictSeat extends SeatColour {
  member?: string;
  memberHref?: string;
  source?: string;
  detail?: { prefix: string; suffix?: string };
}

interface DistrictSeatMapOptions {
  history: SeatHistory & { sources?: Readonly<Record<string, string>> };
  on: string;
  chamber: string;
  palette: Readonly<Record<string, SeatColour>>;
}

export interface DistrictSeatMap {
  seats: Readonly<Record<string, DistrictSeat>>;
  legend: readonly SeatColour[];
}

const fallbackColours = {
  vacant: { label: 'Vacant', colour: '#858b96' },
  pending: { label: 'Pending', colour: '#858b96' },
  other: { label: 'Other', colour: '#858b96' },
};

/** Builds a district map and legend for one chamber at a recorded date. */
export function buildDistrictSeatMap({ history, on, chamber, palette }: DistrictSeatMapOptions): DistrictSeatMap {
  const colours = new Map(Object.entries(palette));
  for (const [id, colour] of Object.entries(fallbackColours)) {
    if (!colours.has(id)) colours.set(id, colour);
  }
  const latestSources = new Map(
    history.changes.filter(change => change.effectiveOn <= on)
      .map(change => [change.seatId, history.sources?.[change.sourceId]]),
  );
  const used = new Set<SeatColour>();
  const seats = Object.fromEntries(
    getSeatHoldings(history, on).filter(seat => seat.chamber === chamber).map(seat => {
      const colour = colours.get(seat.holder?.partyId ?? seat.status) ?? palette.other ?? fallbackColours.other;
      used.add(colour);

      return [seat.electorate, {
        ...colour,
        member: seat.holder?.member,
        source: latestSources.has(seat.seatId)
          ? latestSources.get(seat.seatId)
          : history.seats[seat.seatId]?.resultUrl,
      }];
    }),
  );

  return { seats, legend: [...colours.values()].filter(colour => used.has(colour)) };
}
