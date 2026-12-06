import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { elections } from '../../../../../data/elections';
import { australianMemberIds, getAustralianMember } from '../../../../../data/elections/australia/members';
import { getLegislativeVoteElection, getLegislativeVoteSource, getMemberLegislativeVotes } from '../../../../../data/legislative-votes';
import { enactedLawIds, enactedLawPath, getEnactedLaw } from '../../victoria-2026/enacted-law-areas';
import styles from './member.module.css';

type MemberPageProps = { params: Promise<{ memberId: string }> };

const { precedingTerm } = elections['victoria-2026'];
const voteElection = getLegislativeVoteElection(precedingTerm.jurisdiction, precedingTerm.electionOn);
const enactedLaws = enactedLawIds.map(id => ({ id, ...getEnactedLaw(id) }))
  .sort((left, right) => right.enactedOn.localeCompare(left.enactedOn));

export const dynamicParams = false;
export const generateStaticParams = () => australianMemberIds.map(memberId => ({ memberId }));

async function loadMember(params: MemberPageProps['params']) {
  const { memberId } = await params;
  const member = getAustralianMember(memberId);
  if (!member) notFound();
  return { ...member, id: memberId };
}

export async function generateMetadata({ params }: MemberPageProps): Promise<Metadata> {
  return { title: (await loadMember(params)).name };
}

export default async function MemberPage({ params }: MemberPageProps) {
  const member = await loadMember(params);
  const votes = voteElection ? getMemberLegislativeVotes(voteElection, member.id) : [];
  const votesByAct = Map.groupBy(votes, ({ actId }) => actId);
  const laws = enactedLaws.filter(({ id }) => votesByAct.has(id));

  return (
    <main id="main" className="content-page" tabIndex={-1}>
      <h1>{member.name}</h1>
      <p>
        Last recorded party affiliation ·{' '}
        {member.source ? <a href={member.source}>{member.partyName}</a> : member.partyName ?? 'Unavailable'}
      </p>
      <section className="surface-card" aria-labelledby="enacted-law-votes">
        <h2 id="enacted-law-votes">Enacted laws voted on</h2>
        <p>Recorded votes in Victoria’s 60th Parliament, including votes on amendments and passage.</p>
        {laws.length ? (
          <table className={styles.votes} aria-labelledby="enacted-law-votes">
            <colgroup><col className={styles.actColumn} /><col /><col className={styles.emptyColumn} /></colgroup>
            <thead>
              <tr><th scope="col">Act</th><th scope="col">Vote</th><th scope="col" /></tr>
            </thead>
            <tbody>
              {laws.map(({ id, title }) => (
                <tr key={id}>
                  <th scope="row">
                    <Link className={styles.actTitle} href={enactedLawPath(id)} title={title} prefetch={false}>{title}</Link>
                  </th>
                  <td>
                    <ul className={styles.voteList}>
                      {votesByAct.get(id).map(({ divisionId, division, vote }) => {
                        const source = getLegislativeVoteSource(voteElection, division.chamber, division.page);
                        const label = `${vote === 'aye' ? 'Aye' : 'No'} · ${division.stage.replaceAll('-', ' ')}`;
                        return <li key={divisionId}>{source ? <a href={source}>{label}</a> : label}</li>;
                      })}
                    </ul>
                  </td>
                  <td />
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p>No recorded votes on enacted laws for this member.</p>}
      </section>
    </main>
  );
}
