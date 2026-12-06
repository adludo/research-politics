import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getVictorianMember, victorianMemberIds } from '../../../../../../data/victorian-members';

type MemberPageProps = { params: Promise<{ memberId: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return victorianMemberIds.map(memberId => ({ memberId }));
}

export async function generateMetadata({ params }: MemberPageProps): Promise<Metadata> {
  const member = getVictorianMember((await params).memberId);
  if (!member) notFound();

  return { title: member.name };
}

export default async function MemberPage({ params }: MemberPageProps) {
  const member = getVictorianMember((await params).memberId);
  if (!member) notFound();

  const { affiliation } = member;
  return (
    <main id="main" className="content-page" tabIndex={-1}>
      <h1>{member.name}</h1>
      <p>
        Last recorded affiliation in Victoria’s 60th Parliament ·{' '}
        {affiliation?.source
          ? <a href={affiliation.source}>{affiliation.party}</a>
          : affiliation?.party ?? 'Unavailable'}
      </p>
    </main>
  );
}
