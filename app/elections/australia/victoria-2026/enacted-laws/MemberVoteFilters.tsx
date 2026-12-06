import { useId } from 'react';
import styles from './member-vote-filters.module.css';

export interface MemberVoteFilterValues {
  name: string;
  partyId: string;
  vote: string;
  sort: string;
}

interface MemberVoteFiltersProps {
  parties: readonly { id: string; code: string; name: string }[];
  visibleCount: number;
  totalCount: number;
  controlsOpen: boolean;
  values: MemberVoteFilterValues;
  onToggle: () => void;
  onChange: (values: MemberVoteFilterValues) => void;
}

export default function MemberVoteFilters({
  parties, visibleCount, totalCount, controlsOpen, values, onToggle, onChange,
}: MemberVoteFiltersProps) {
  const fieldId = useId();
  const controlsId = `${fieldId}-controls`;

  return (
    <>
      <div className={styles.filterBar}>
        <p className={styles.resultCount} role="status">
          {visibleCount ? `Showing ${visibleCount} of ${totalCount} votes` : 'No votes match these filters.'}
        </p>
        <button
          type="button"
          className={styles.filterToggle}
          aria-label="Filter and sort votes"
          title="Filter and sort votes"
          aria-expanded={controlsOpen}
          aria-controls={controlsId}
          onClick={onToggle}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 5h16l-6 7v5l-4 2v-7z" />
          </svg>
        </button>
      </div>
      <div id={controlsId} className={styles.controls} role="group" aria-label="Filter and sort votes" hidden={!controlsOpen}>
        <div>
          <label htmlFor={`${fieldId}-name`}>Member name</label>
          <input id={`${fieldId}-name`} type="search" value={values.name} onChange={event => onChange({ ...values, name: event.target.value })} />
        </div>
        <div>
          <label htmlFor={`${fieldId}-party`}>Party</label>
          <select id={`${fieldId}-party`} value={values.partyId} onChange={event => onChange({ ...values, partyId: event.target.value })}>
            <option value="">All parties</option>
            {parties.map(party => <option key={party.id} value={party.id}>{party.code} · {party.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={`${fieldId}-vote`}>Vote</label>
          <select id={`${fieldId}-vote`} value={values.vote} onChange={event => onChange({ ...values, vote: event.target.value })}>
            <option value="">All votes</option>
            <option>Aye</option>
            <option>No</option>
          </select>
        </div>
        <div>
          <label htmlFor={`${fieldId}-sort`}>Sort by</label>
          <select id={`${fieldId}-sort`} value={values.sort} onChange={event => onChange({ ...values, sort: event.target.value })}>
            <option value="surname-asc">Surname (A–Z)</option>
            <option value="surname-desc">Surname (Z–A)</option>
            <option value="party">Party (A–Z)</option>
            <option value="aye-first">Vote (Aye first)</option>
            <option value="no-first">Vote (No first)</option>
          </select>
        </div>
      </div>
    </>
  );
}
