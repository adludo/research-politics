import Link from 'next/link';
import type { DistrictSeat } from '../../data/district-seat-map';

export default function DistrictSeatDetails({ seat, className }: { seat?: DistrictSeat; className: string }) {
  const member = seat?.memberHref ? <Link href={seat.memberHref}>{seat.member}</Link> : seat?.member;

  return (
    <p className={className}>
      {seat?.detail
        ? <>{seat.detail.prefix}{member}{seat.detail.suffix}</>
        : <>{member && <>{member} · </>}{seat?.label ?? 'Victorian Legislative Assembly district'}</>}
      {seat?.source && <> · <a href={seat.source}>Seat source</a></>}
    </p>
  );
}
