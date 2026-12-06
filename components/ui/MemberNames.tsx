import Link from 'next/link';
import { australianMemberNamePattern, memberPathByName } from '../../data/elections/australia/members';

export default function MemberNames({ text }: { text: string }) {
  if (!australianMemberNamePattern) return text;

  return text.split(australianMemberNamePattern).map((part, index) => {
    const href = index % 2 === 1 ? memberPathByName(part) : undefined;
    return href ? <Link key={index} href={href} prefetch={false}>{part}</Link> : part;
  });
}
