'use client';

import Link from 'next/link';
import FilterSort from '../../../../../components/ui/FilterSort';
import styles from './member-roll-call.module.css';

export interface MemberVote {
  id: string;
  name: string;
  memberHref: string;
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
  const partiesById = new Map(parties.map(party => [party.id, party]));

  return (
    <FilterSort
      values={voters}
      itemLabel="votes"
      filters={[
        { id: 'name', label: 'Member name', getValue: member => member.name },
        {
          id: 'party',
          label: 'Party',
          getValue: member => member.partyId,
          options: [
            { value: '', label: 'All parties' },
            ...parties.map(party => ({ value: party.id, label: `${party.code} · ${party.name}` })),
          ],
        },
        {
          id: 'vote',
          label: 'Vote',
          getValue: member => member.vote,
          options: [
            { value: '', label: 'All votes' },
            { value: 'Aye', label: 'Aye' },
            { value: 'No', label: 'No' },
          ],
        },
      ]}
      sorts={[
        // The server supplies surname order. Stable sorts retain it within parties and vote groups.
        { id: 'surname-asc', label: 'Surname (A–Z)' },
        { id: 'surname-desc', label: 'Surname (Z–A)', order: members => members.reverse() },
        {
          id: 'party',
          label: 'Party (A–Z)',
          order: members => members.sort((left, right) =>
            alphabetical.compare(partiesById.get(left.partyId)?.name ?? '', partiesById.get(right.partyId)?.name ?? '')),
        },
        {
          id: 'aye-first',
          label: 'Vote (Aye first)',
          order: members => members.sort((left, right) => Number(right.vote === 'Aye') - Number(left.vote === 'Aye')),
        },
        {
          id: 'no-first',
          label: 'Vote (No first)',
          order: members => members.sort((left, right) => Number(right.vote === 'No') - Number(left.vote === 'No')),
        },
      ]}
    >
      {visible => (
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
                    <Link href={member.memberHref} prefetch={false}>{member.name}</Link>{member.district && <> <a className={styles.seatCode} href={member.district.href}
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
      )}
    </FilterSort>
  );
}
