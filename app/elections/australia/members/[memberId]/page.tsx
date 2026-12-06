import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { australianMemberIds, getAustralianMember } from '../../../../../data/elections/australia/members';

type MemberPageProps = { params: Promise<{ memberId: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => australianMemberIds.map(memberId => ({ memberId }));

async function loadMember(params: MemberPageProps['params']) {
  const { memberId } = await params;
  const member = getAustralianMember(memberId);
  if (!member) notFound();
  return member;
}

export async function generateMetadata({ params }: MemberPageProps): Promise<Metadata> {
  return { title: (await loadMember(params)).name };
}

export default async function MemberPage({ params }: MemberPageProps) {
  const member = await loadMember(params);

  return (
    <main id="main" className="content-page" tabIndex={-1}>
      <h1>{member.name}</h1>
      <p>
        Last recorded party affiliation ·{' '}
        {member.source ? <a href={member.source}>{member.partyName}</a> : member.partyName ?? 'Unavailable'}
      </p>
    </main>
  );
}
