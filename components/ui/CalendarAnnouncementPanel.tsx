import type { ReactNode, Ref } from 'react';
import AnchoredDetailPanel from './AnchoredDetailPanel';
import styles from './ElectionCalendar.module.css';

export interface CalendarAnnouncement {
  party: string;
  area: string;
  text: ReactNode;
  sourceUrl: string;
}

const dateFormat = new Intl.DateTimeFormat('en-AU', { dateStyle: 'long', timeZone: 'UTC' });

export default function CalendarAnnouncementPanel({ id, date, announcements, onClose, panelRef, headingRef }: {
  id: string;
  date: string;
  announcements: readonly CalendarAnnouncement[];
  onClose: () => void;
  panelRef: Ref<HTMLElement>;
  headingRef: Ref<HTMLHeadingElement>;
}) {
  return (
    <AnchoredDetailPanel
      id={id}
      title={`Announcements on ${dateFormat.format(new Date(date))}`}
      onClose={onClose}
      panelRef={panelRef}
      headingRef={headingRef}
    >
      <ul className={styles.announcementList}>
        {announcements.map(({ party, area, text, sourceUrl }, index) => (
          <li key={index}>
            <strong>{party} · {area}</strong>
            <p>{text}</p>
            <a href={sourceUrl}>Announcement source</a>
          </li>
        ))}
      </ul>
    </AnchoredDetailPanel>
  );
}
