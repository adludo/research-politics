import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { australianMemberParams, getAustralianMember } from '../../../../../../data/elections/australia/members';

type MemberPageProps = { params: Promise<{ termSlug: string; memberId: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => australianMemberParams;

async function loadMember(params: MemberPageProps['params']) {
  const { termSlug, memberId } = await params;
  const member = getAustralianMember(termSlug, memberId);
  if (!member) notFound();
  return member;
}

export async function generateMetadata({ params }: MemberPageProps): Promise<Metadata> {
  return { title: (await loadMember(params)).name };
}

const dateFormat = new Intl.DateTimeFormat('en-AU', { dateStyle: 'long', timeZone: 'UTC' });

export default async function MemberPage({ params }: MemberPageProps) {
  const member = await loadMember(params);

  return (
    <main id="main" className="content-page" tabIndex={-1}>
      <h1>{member.name}</h1>
      <p>
        Last recorded party affiliation for the term elected on{' '}
        <time dateTime={member.electionOn}>{dateFormat.format(new Date(member.electionOn))}</time>
        {' · '}
        {member.source ? <a href={member.source}>{member.partyName}</a> : member.partyName ?? 'Unavailable'}
      </p>
    </main>
  );
}
