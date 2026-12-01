import victoria2022 from './seat-history/victoria-2022.json';

export interface SeatHolder {
  member: string;
  partyId: string;
}

interface Seat {
  chamber: string;
  electorate: string;
  electionOrder?: number;
  elected: SeatHolder | null;
  resultUrl?: string;
}

interface SeatChange {
  effectiveOn: string;
  seatId: string;
  kind: string;
  holder: SeatHolder | null;
  sourceId: string;
}

export interface SeatHistory {
  electionOn: string;
  parliamentExpiredOn?: string;
  seats: Readonly<Record<string, Seat>>;
  changes: readonly SeatChange[];
}

export interface SeatHolding {
  seatId: string;
  chamber: string;
  electorate: string;
  holder: SeatHolder | null;
  status: 'occupied' | 'pending' | 'vacant';
}

export const victoria2022SeatHistory = victoria2022 satisfies SeatHistory;

/** Reconstructs holdings using known results and changes effective by an ISO date, inclusive. */
export function getSeatHoldings(history: SeatHistory, on: string): SeatHolding[] {
  if (on < history.electionOn || (history.parliamentExpiredOn && on >= history.parliamentExpiredOn)) {
    throw new RangeError('Date is outside the recorded parliament');
  }

  const changes = new Map<string, SeatChange>();
  for (const change of history.changes) {
    if (change.effectiveOn > on) break;
    changes.set(change.seatId, change);
  }

  return Object.entries(history.seats).map(([seatId, seat]) => {
    const change = changes.get(seatId);
    const holder = change ? change.holder : seat.elected;
    return {
      seatId,
      chamber: seat.chamber,
      electorate: seat.electorate,
      holder,
      status: holder ? 'occupied' : change ? 'vacant' : 'pending',
    };
  });
}

export function countSeatsByChamber(holdings: readonly SeatHolding[]) {
  const chambers = new Map<string, { parties: Map<string, number>; pending: number; vacant: number }>();
  for (const { chamber, holder, status } of holdings) {
    const totals = chambers.get(chamber) ?? { parties: new Map<string, number>(), pending: 0, vacant: 0 };
    if (holder) totals.parties.set(holder.partyId, (totals.parties.get(holder.partyId) ?? 0) + 1);
    if (status !== 'occupied') totals[status] += 1;
    chambers.set(chamber, totals);
  }

  return chambers;
}
