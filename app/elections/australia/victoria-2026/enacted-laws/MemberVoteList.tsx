'use client';

import { useState } from 'react';
import MemberVoteFilters, { type MemberVoteFilterValues } from './MemberVoteFilters';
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
  const [controlsOpen, setControlsOpen] = useState(false);
  const [filters, setFilters] = useState<MemberVoteFilterValues>({
    name: '',
    partyId: '',
    vote: '',
    sort: 'surname-asc',
  });
  const partiesById = new Map(parties.map(party => [party.id, party]));
  let visible = voters;
  if (controlsOpen) {
    const { name, partyId, vote, sort } = filters;
    const search = name.trim().toLocaleLowerCase('en-AU');
    // The server provides surname order. Stable sorts retain it within parties and vote groups.
    const filtered = voters.filter(member =>
      (!search || member.name.toLocaleLowerCase('en-AU').includes(search)) &&
      (!partyId || member.partyId === partyId) &&
      (!vote || member.vote === vote),
    );
    if (sort === 'surname-desc') filtered.reverse();
    if (sort === 'party') filtered.sort((left, right) =>
      alphabetical.compare(partiesById.get(left.partyId)?.name ?? '', partiesById.get(right.partyId)?.name ?? ''));
    if (sort === 'aye-first' || sort === 'no-first') {
      const first = sort === 'aye-first' ? 'Aye' : 'No';
      filtered.sort((left, right) => Number(right.vote === first) - Number(left.vote === first));
    }
    visible = filtered;
  }

  return (
    <>
      <MemberVoteFilters
        parties={parties}
        visibleCount={visible.length}
        totalCount={voters.length}
        controlsOpen={controlsOpen}
        values={filters}
        onToggle={() => setControlsOpen(open => !open)}
        onChange={setFilters}
      />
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
