import victoria2022SeatHistory from '../../../../../data/elections/australia/victoria/victoria-2022/seat-history.json';
import type { ElectionTerm } from '../../../../../data/elections';
import { getLegislativeVoteElection, getLegislativeVoteSource } from '../../../../../data/legislative-votes';
import { getSeatHoldings } from '../../../../../data/seat-history';
import DistrictCodeKey from '../../../../../components/ui/DistrictCodeKey';
import { victorianDistrictTiles } from '../../../../../data/elections/australia/victoria/victorian-district-tiles';
import MemberRollCall from './MemberRollCall';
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

export default function ActPassageVotes({ actId, term }: { actId: string; term?: ElectionTerm }) {
  const election = term && getLegislativeVoteElection(term.jurisdiction, term.electionOn);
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
                      <MemberRollCall
                        election={election}
                        division={division}
                        seats={occupiedSeats}
                      />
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
      {!!record?.passage.assembly?.divisionIds.length && <DistrictCodeKey districts={victorianDistrictTiles} />}
    </section>
  );
}
