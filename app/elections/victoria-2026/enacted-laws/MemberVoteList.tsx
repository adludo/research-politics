'use client';

import { useId, useState } from 'react';
import styles from './member-roll-call.module.css';

export interface MemberVote {
  id: string;
  name: string;
  vote: 'Aye' | 'No';
  district?: { code: string; name: string; href: string };
  partyId?: string;
  isMinister: boolean;
}

interface Party {
  id: string;
  code: string;
  name: string;
  colour: string;
}

const alphabetical = new Intl.Collator('en-AU', { sensitivity: 'base' });

function PartyCode({ party }: { party: Party }) {
  return (
    <span className={styles.party}>
      <span className={styles.partyColour} style={{ backgroundColor: party.colour }} aria-hidden="true" />
      <abbr title={party.name}>{party.code}</abbr>
    </span>
  );
}

export default function MemberVoteList({ voters, parties }: { voters: readonly MemberVote[]; parties: readonly Party[] }) {
  const fieldId = useId();
  const [name, setName] = useState('');
  const [partyId, setPartyId] = useState('');
  const [vote, setVote] = useState('');
  const [sort, setSort] = useState('surname-asc');
  const partiesById = new Map(parties.map(party => [party.id, party]));
  const search = name.trim().toLocaleLowerCase('en-AU');

  // The server provides surname order. Stable sorts retain it within parties and vote groups.
  const visible = voters.filter(member =>
    (!search || member.name.toLocaleLowerCase('en-AU').includes(search)) &&
    (!partyId || member.partyId === partyId) &&
    (!vote || member.vote === vote),
  );
  if (sort === 'surname-desc') visible.reverse();
  if (sort === 'party') visible.sort((left, right) =>
    alphabetical.compare(partiesById.get(left.partyId)?.name ?? '', partiesById.get(right.partyId)?.name ?? ''));
  if (sort === 'aye-first' || sort === 'no-first') {
    const first = sort === 'aye-first' ? 'Aye' : 'No';
    visible.sort((left, right) => Number(right.vote === first) - Number(left.vote === first));
  }

  return (
    <>
      <div className={styles.controls} role="group" aria-label="Filter and sort votes">
        <div>
          <label htmlFor={`${fieldId}-name`}>Member name</label>
          <input id={`${fieldId}-name`} type="search" value={name} onChange={event => setName(event.target.value)} />
        </div>
        <div>
          <label htmlFor={`${fieldId}-party`}>Party</label>
          <select id={`${fieldId}-party`} value={partyId} onChange={event => setPartyId(event.target.value)}>
            <option value="">All parties</option>
            {parties.map(party => <option key={party.id} value={party.id}>{party.code} · {party.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={`${fieldId}-vote`}>Vote</label>
          <select id={`${fieldId}-vote`} value={vote} onChange={event => setVote(event.target.value)}>
            <option value="">All votes</option>
            <option>Aye</option>
            <option>No</option>
          </select>
        </div>
        <div>
          <label htmlFor={`${fieldId}-sort`}>Sort by</label>
          <select id={`${fieldId}-sort`} value={sort} onChange={event => setSort(event.target.value)}>
            <option value="surname-asc">Surname (A–Z)</option>
            <option value="surname-desc">Surname (Z–A)</option>
            <option value="party">Party (A–Z)</option>
            <option value="aye-first">Vote (Aye first)</option>
            <option value="no-first">Vote (No first)</option>
          </select>
        </div>
      </div>
      <p className={styles.resultCount} role="status">
        {visible.length ? `Showing ${visible.length} of ${voters.length} votes` : 'No votes match these filters.'}
      </p>
      <div className={parties.length ? styles.rollCallLayout : undefined}>
        {parties.length > 0 && (
          <aside className={styles.partyKey} aria-label="Party key">
            <strong>Party key</strong>
            <dl>
              {parties.map(party => (
                <div key={party.id}>
                  <dt><PartyCode party={party} /></dt>
                  <dd>{party.name}</dd>
                </div>
              ))}
            </dl>
          </aside>
        )}
        <dl className={styles.memberVoteList}>
          {visible.map(member => {
            const party = partiesById.get(member.partyId);
            return (
              <div key={member.id}>
                <dt>
                  {member.name}{member.district && <> <a className={styles.seatCode} href={member.district.href}
                    aria-label={`${member.district.code} · ${member.district.name} in the district name key`}>{member.district.code}</a></>}
                  {member.isMinister && <> <small>· Minister</small></>}
                  {party && <> <PartyCode party={party} /></>}
                </dt>
                <dd className={member.vote === 'Aye' ? styles.voteAye : styles.voteNo}>{member.vote}</dd>
              </div>
            );
          })}
        </dl>
      </div>
    </>
  );
}
