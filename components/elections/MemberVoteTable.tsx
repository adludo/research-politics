'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import styles from './MemberVoteTable.module.css';

const columns = [
  { id: 'act', label: 'Act', buttonLabel: 'Filter and sort Act titles' },
  { id: 'vote', label: 'Vote', buttonLabel: 'Filter votes' },
  { id: 'alignment', label: 'Party alignment', buttonLabel: 'Filter party alignment' },
] as const;

type Column = (typeof columns)[number]['id'];
type Vote = 'aye' | 'no';

const voteStages: Readonly<Record<string, { code: string; label: string }>> = {
  'first-reading': { code: '1R', label: 'First reading' },
  'second-reading': { code: '2R', label: 'Second reading' },
  'third-reading': { code: '3R', label: 'Third reading' },
  'second-and-third-reading': { code: '2R+3R', label: 'Combined second and third reading' },
  amendment: { code: 'AM', label: 'Amendment' },
  'consideration-in-detail': { code: 'CD', label: 'Consideration in detail' },
  committee: { code: 'CM', label: 'Committee' },
  procedure: { code: 'PR', label: 'Procedure' },
  'bill-passage': { code: 'BP', label: 'Motion to pass the bill' },
};
const alignmentLabels = {
  with: 'With party majority',
  against: 'Against party majority',
  mixed: 'Mixed',
  unclear: 'No clear comparison',
  independent: 'Independent',
  'no-passage-vote': 'No recorded passage vote',
};
type Alignment = keyof typeof alignmentLabels;

export interface MemberVoteTableRow {
  id: string;
  title: string;
  href: string;
  votes: readonly { divisionId: string; vote: Vote; stage: string; source?: string }[];
  alignment: Alignment;
  comparisons: readonly {
    divisionId: string;
    alignment: Alignment;
    peers?: { aye: number; no: number };
    source?: string;
  }[];
}

interface MemberVoteTableProps {
  rows: readonly MemberVoteTableRow[];
  labelledBy: string;
  alignmentDescription: string;
}

const actTitleOrder = new Intl.Collator('en-AU', { sensitivity: 'base' });

function VoteRow({ title, href, votes, alignment, comparisons }: MemberVoteTableRow) {
  return (
    <tr>
      <th scope="row">
        <Link className={styles.actTitle} href={href} title={title} prefetch={false}>
          <span>{title}</span>
        </Link>
      </th>
      <td>
        <ul className={styles.voteList}>
          {votes.map(({ divisionId, stage, vote, source }) => {
            const choice = vote === 'aye' ? 'Aye' : 'No';
            const stageInfo = voteStages[stage];
            const stageLabel = stageInfo?.label ?? stage.replaceAll('-', ' ');
            const label = <>{choice} · {stageInfo ? <abbr title={stageLabel}>{stageInfo.code}</abbr> : stageLabel}</>;
            return (
              <li key={divisionId}>
                {source ? <a href={source} aria-label={`${choice} · ${stageLabel}`}>{label}</a> : label}
              </li>
            );
          })}
        </ul>
      </td>
      <td className={styles.alignment}>
        <strong>{alignmentLabels[alignment]}</strong>
        {comparisons.some(({ peers }) => peers) && (
          <ul className={styles.voteList} aria-label="Recorded votes by party colleagues">
            {comparisons.map(({ divisionId, alignment, peers, source }) => {
              const tally = peers ? `${peers.aye} Aye · ${peers.no} No` : alignmentLabels[alignment];
              return <li key={divisionId}>{source ? <a href={source}>{tally}</a> : tally}</li>;
            })}
          </ul>
        )}
      </td>
    </tr>
  );
}

export default function MemberVoteTable({ rows, labelledBy, alignmentDescription }: MemberVoteTableProps) {
  const instanceId = useId();
  const panelId = `${instanceId}-filters`;
  const voteKeyId = `${instanceId}-vote-key`;
  const alignmentKeyId = `${instanceId}-alignment`;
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
    (!vote || row.votes.some(record => record.vote === vote)) &&
    (!alignment || row.alignment === alignment),
  );
  if (sort) results.sort((left, right) => sort === 'asc'
    ? actTitleOrder.compare(left.title, right.title)
    : actTitleOrder.compare(right.title, left.title));

  const activeFilters = { act: Boolean(query || sort), vote: Boolean(vote), alignment: Boolean(alignment) };

  function clearFilters() {
    setSearch('');
    setVote('');
    setAlignment('');
  }

  if (!rows.length) return <p>No recorded votes on enacted laws for this member.</p>;

  return (
    <>
      <p className={styles.voteKey} id={voteKeyId}>
        <strong>Vote key</strong>
        {Object.values(voteStages).map(({ code, label }) => <span key={code}>{code} · {label}</span>)}
      </p>
      <p id={alignmentKeyId}>{alignmentDescription}</p>
      <div className={styles.filterBar}>
        <p className={styles.filterCount} role="status">Showing {results.length} of {rows.length} Acts</p>
        <button type="button" className={styles.clearFilters} onClick={clearFilters}>Clear all filters</button>
      </div>
      <table className={styles.votes} aria-labelledby={labelledBy} aria-describedby={`${voteKeyId} ${alignmentKeyId}`}>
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
            </td>
          </tr>
          {results.length
            ? results.map(row => <VoteRow key={row.id} {...row} />)
            : <tr><td colSpan={3}>No Acts match these filters.</td></tr>}
        </tbody>
      </table>
    </>
  );
}
