'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import styles from './member.module.css';

const columns = [
  { id: 'act', label: 'Act', buttonLabel: 'Filter and sort Act titles' },
  { id: 'vote', label: 'Vote', buttonLabel: 'Filter votes' },
  { id: 'alignment', label: 'Party alignment', buttonLabel: 'Filter party alignment' },
] as const;

type Column = (typeof columns)[number]['id'];

interface VoteRow {
  id: string;
  title: string;
  votes: readonly string[];
  alignment: string;
  content: ReactNode;
}

interface MemberVoteTableProps {
  rows: readonly VoteRow[];
  alignmentLabels: Readonly<Record<string, string>>;
}

const actTitleOrder = new Intl.Collator('en-AU', { sensitivity: 'base' });

export default function MemberVoteTable({ rows, alignmentLabels }: MemberVoteTableProps) {
  const panelId = useId();
  const panel = useRef<HTMLTableCellElement>(null);
  const [openColumn, setOpenColumn] = useState<Column>();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('');
  const [vote, setVote] = useState('');
  const [alignment, setAlignment] = useState('');

  useEffect(() => {
    if (openColumn) panel.current?.querySelector<HTMLElement>('input, select')?.focus();
  }, [openColumn]);

  const query = search.trim().toLowerCase();
  const results = rows.filter(row =>
    (!query || row.title.toLowerCase().includes(query)) &&
    (!vote || row.votes.includes(vote)) &&
    (!alignment || row.alignment === alignment),
  );
  if (sort) results.sort((left, right) => sort === 'asc'
    ? actTitleOrder.compare(left.title, right.title)
    : actTitleOrder.compare(right.title, left.title));

  const activeFilters = { act: Boolean(query || sort), vote: Boolean(vote), alignment: Boolean(alignment) };

  return (
    <table className={styles.votes} aria-labelledby="enacted-law-votes" aria-describedby="vote-stage-key party-alignment-key">
      <colgroup><col className={styles.actColumn} /><col /><col className={styles.alignmentColumn} /></colgroup>
      <thead>
        <tr>
          {columns.map(({ id, label, buttonLabel }) => (
            <th key={id} scope="col" aria-sort={id === 'act' && sort ? (sort === 'asc' ? 'ascending' : 'descending') : undefined}>
              <button
                type="button"
                className={styles.columnButton}
                aria-label={activeFilters[id] ? `${buttonLabel} (active)` : buttonLabel}
                aria-expanded={openColumn === id}
                aria-controls={panelId}
                data-active={activeFilters[id]}
                onClick={() => setOpenColumn(current => current === id ? undefined : id)}
              >
                <span>{label}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 5h16l-6 7v5l-4 2v-7z" />
                </svg>
              </button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr hidden={!openColumn}>
          <td id={panelId} colSpan={3} ref={panel}>
            <div className={styles.columnControls}>
              {openColumn === 'act' && (
                <>
                  <div>
                    <label htmlFor={`${panelId}-search`}>Act title</label>
                    <input id={`${panelId}-search`} type="search" value={search} onChange={event => setSearch(event.target.value)} />
                  </div>
                  <div>
                    <label htmlFor={`${panelId}-sort`}>Sort Act titles</label>
                    <select id={`${panelId}-sort`} value={sort} onChange={event => setSort(event.target.value)}>
                      <option value="">Newest first</option>
                      <option value="asc">A–Z</option>
                      <option value="desc">Z–A</option>
                    </select>
                  </div>
                </>
              )}
              {openColumn === 'vote' && (
                <div>
                  <label htmlFor={`${panelId}-vote`}>Filter by vote</label>
                  <select id={`${panelId}-vote`} value={vote} onChange={event => setVote(event.target.value)}>
                    <option value="">Any vote</option>
                    <option value="aye">Aye</option>
                    <option value="no">No</option>
                  </select>
                </div>
              )}
              {openColumn === 'alignment' && (
                <div>
                  <label htmlFor={`${panelId}-alignment`}>Filter by party alignment</label>
                  <select id={`${panelId}-alignment`} value={alignment} onChange={event => setAlignment(event.target.value)}>
                    <option value="">Any alignment</option>
                    {Object.entries(alignmentLabels).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
            <p className={styles.filterCount} role="status">Showing {results.length} of {rows.length} Acts</p>
          </td>
        </tr>
        {results.length
          ? results.map(row => <tr key={row.id}>{row.content}</tr>)
          : <tr><td colSpan={3}>No Acts match these filters.</td></tr>}
      </tbody>
    </table>
  );
}
