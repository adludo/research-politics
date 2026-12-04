import { getLegislativeMinistry, getLegislativeVoteElection, getLegislativeVoteSource } from '../../../../data/legislative-votes';
import { getSeatHoldings, victoria2022SeatHistory } from '../../../../data/seat-history';
import { victorianDistrictTiles } from '../../../../data/victorian-district-tiles';
import VictorianElectionMaps from '../VictorianElectionMaps';
import styles from './enacted-laws.module.css';

const chambers = [
  { id: 'assembly', name: 'Legislative Assembly' },
  { id: 'council', name: 'Legislative Council' },
];

const passageStages: Readonly<Record<string, string>> = {
  'third-reading': 'Third reading',
  'second-and-third-reading': 'Combined second and third reading',
  'bill-passage': 'Motion to pass the bill',
};

const election = getLegislativeVoteElection(victoria2022SeatHistory.jurisdiction, victoria2022SeatHistory.electionOn);
const nameOrder = new Intl.Collator('en-AU', { sensitivity: 'base' });
const surname = (name: string) => name.match(/(?:\bde\s+)?\S+$/i)?.[0] ?? name;
const membersBySurname = [...(election?.members ?? [])].sort((left, right) =>
  nameOrder.compare(surname(left.name), surname(right.name)) || nameOrder.compare(left.name, right.name),
);
const districtCodes = new Map(victorianDistrictTiles.map(({ name, code }) => [name, code]));
const regionCodes: Readonly<Record<string, string>> = {
  'Eastern Victoria': 'EVR',
  'North-Eastern Metropolitan': 'NEM',
  'Northern Metropolitan': 'NMR',
  'Northern Victoria': 'NVR',
  'South-Eastern Metropolitan': 'SEM',
  'Southern Metropolitan': 'SMR',
  'Western Metropolitan': 'WMR',
  'Western Victoria': 'WVR',
};

export default function ActPassageVotes({ actId }: { actId: string }) {
  const record = election?.acts[actId];
  const hasRecordedDivision = chambers.some(({ id }) => record?.passage[id]?.divisionIds.length);
  const hasPassageWithoutCount = chambers.some(({ id }) => record?.passage[id]?.divisionIds.length === 0);
  return (
    <section className="surface-card" aria-labelledby="passage-votes">
      <h2 id="passage-votes">Votes on passage</h2>
      {chambers.map(({ id, name }) => {
        const passage = record?.passage[id];
        return (
          <div key={id} className={styles.chamber}>
            <h3>{name}</h3>
            {!election || !passage ? (
              <p>Passage record unavailable.</p>
            ) : passage.divisionIds.length === 0 ? (
              <p>
                <strong>Passed without a published vote count.</strong>{' '}
                The official proceedings confirm passage. The vote margin and individual votes are unknown.{' '}
                <a href={getLegislativeVoteSource(election, id, passage.page)}>Read the official proceedings</a>
              </p>
            ) : (
              <ul className={styles.divisions}>
                {passage.divisionIds.map(divisionId => {
                  const division = election.divisions[divisionId];
                  const { ayes, noes } = election.rollCalls[division.rollCall];
                  const occupiedSeats = getSeatHoldings(victoria2022SeatHistory, division.sittingOn)
                    .filter(seat => seat.chamber === id && seat.holder);
                  const electorates = new Map(occupiedSeats.map(({ holder, electorate }) => [
                    holder!.member.toLowerCase(), electorate,
                  ]));
                  const ministry = getLegislativeMinistry(election, division.sittingOn);
                  const ayeIds = new Set(ayes);
                  const noIds = new Set(noes);
                  const voters = membersBySurname.filter(member => ayeIds.has(member.id) || noIds.has(member.id));
                  const withoutRecordedVote = occupiedSeats.length - ayes.length - noes.length;
                  return (
                    <li key={divisionId}>
                      <a href={getLegislativeVoteSource(election, id, division.page)}>
                        {passageStages[division.stage]}
                      </a>
                      <dl className={styles.voteCounts}>
                        <div><dt>Aye</dt><dd>{ayes.length}</dd></div>
                        <div><dt>No</dt><dd>{noes.length}</dd></div>
                        <div><dt>No recorded vote</dt><dd>{withoutRecordedVote}</dd></div>
                      </dl>
                      <details className={styles.memberVotes}>
                        <summary>How members voted</summary>
                        <dl className={styles.memberVoteList}>
                          {voters.map(({ id: memberId, name }) => {
                            const electorate = electorates.get(name.toLowerCase());
                            const code = electorate && (id === 'assembly' ? districtCodes.get(electorate) : regionCodes[electorate]);
                            const aye = ayeIds.has(memberId);
                            return (
                              <div key={memberId}>
                                <dt>
                                  {name}{code && <> <abbr className={styles.seatCode} title={electorate}>{code}</abbr></>}
                                  {ministry.memberIds.has(memberId) && <> <small>· Minister</small></>}
                                </dt>
                                <dd className={aye ? styles.voteAye : styles.voteNo}>{aye ? 'Aye' : 'No'}</dd>
                              </div>
                            );
                          })}
                        </dl>
                        {ministry.source && <a href={ministry.source}>Ministry record</a>}
                      </details>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
      {hasPassageWithoutCount && (
        <p className={styles.metadata}>
          A chamber can agree to a bill by voice vote. Members call “Aye” or “No”, and the chair announces the result.
          When a named vote is recorded, the proceedings list the counts and how each participating member voted.
        </p>
      )}
      {hasRecordedDivision && (
        <p className={styles.metadata}>
          “No recorded vote” counts occupied seats on the sitting date whose members had no vote on the roll call.
          Absences and abstentions are unknown.
        </p>
      )}
      {hasRecordedDivision && (
        <section aria-labelledby="act-district-maps">
          <h3 id="act-district-maps">Electoral districts before the 2026 election</h3>
          <VictorianElectionMaps showResultsSwitch={false} />
        </section>
      )}
    </section>
  );
}
