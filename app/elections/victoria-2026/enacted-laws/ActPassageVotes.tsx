import { getLegislativeVoteElection, getLegislativeVoteSource } from '../../../../data/legislative-votes';
import { getSeatHoldings, victoria2022SeatHistory } from '../../../../data/seat-history';
import { getVictorianMinistry } from '../../../../data/victorian-ministry-2022-2026';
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
                    .filter(seat => seat.chamber === id && seat.status === 'occupied').length;
                  const ministry = getVictorianMinistry(division.sittingOn);
                  const ministers = election.members.filter(member => member.chamber === id && ministry.memberIds.has(member.id));
                  const withoutRecordedVote = occupiedSeats - ayes.length - noes.length;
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
                      {ministers.length > 0 && (
                        <details className={styles.ministerVotes}>
                          <summary>How ministers voted</summary>
                          <dl className={styles.ministerList}>
                            {ministers.map(({ id: memberId, name }) => (
                              <div key={memberId}>
                                <dt>{name}</dt>
                                <dd>{ayes.includes(memberId) ? 'Aye' : noes.includes(memberId) ? 'No' : 'No recorded vote'}</dd>
                              </div>
                            ))}
                          </dl>
                          <a href={ministry.source}>Ministry record</a>
                        </details>
                      )}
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
