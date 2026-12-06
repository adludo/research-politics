import type { MouseEventHandler } from 'react';
import type { ElectionParty } from '../elections/types';
import styles from './ElectionCalendar.module.css';

const dateFormat = new Intl.DateTimeFormat('en-AU', { dateStyle: 'long', timeZone: 'UTC' });

function PartyDot({ colour }: { colour: string }) {
  return <span className={styles.partyDot} style={{ backgroundColor: colour }} aria-hidden="true" />;
}

export function CalendarPartyLegend({ parties }: { parties: readonly ElectionParty[] }) {
  return (
    <ul className={styles.partyLegend} aria-label="Party colours">
      {parties.map(party => (
        <li key={party.name}>
          <PartyDot colour={party.colour} />
          {party.label}
        </li>
      ))}
    </ul>
  );
}

export default function AnnouncementDayButton({ date, announcementParties, parties, milestone, expanded, panelId, onClick }: {
  date: string;
  announcementParties: readonly string[];
  parties: readonly ElectionParty[];
  milestone?: string;
  expanded: boolean;
  panelId: string;
  onClick: MouseEventHandler<HTMLButtonElement>;
}) {
  const day = new Date(date);
  const partyNames = [...new Set(announcementParties)];
  const markers = parties.filter(party => partyNames.includes(party.name));
  const label = `${dateFormat.format(day)}, policy announcements from ${partyNames.join(', ')}${milestone ? `, ${milestone}` : ''}`;

  return (
    <button
      type="button"
      className={styles.announcementDay}
      aria-label={label}
      aria-expanded={expanded}
      aria-controls={expanded ? panelId : undefined}
      onClick={onClick}
    >
      <time dateTime={date} className={milestone ? styles.votingDay : undefined}>
        {day.getUTCDate()}{milestone && <span>{milestone}</span>}
      </time>
      {markers.length > 0 && (
        <span className={styles.partyDots} aria-hidden="true">
          {markers.map(party => <PartyDot key={party.name} colour={party.colour} />)}
        </span>
      )}
    </button>
  );
}
