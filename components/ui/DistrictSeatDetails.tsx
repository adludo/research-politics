import type { DistrictSeat } from '../../data/district-seat-map';

export default function DistrictSeatDetails({ seat, className }: { seat?: DistrictSeat; className: string }) {
  return (
    <p className={className}>
      {seat?.detail ?? (seat?.member ? `${seat.member} · ${seat.label}` : seat?.label ?? 'Victorian Legislative Assembly district')}
      {seat?.source && <> · <a href={seat.source}>Seat source</a></>}
    </p>
  );
}
