import Link from 'next/link';
import { memberNamePattern, memberPathByName } from '../../data/elections/australia/members';

export default function MemberNames({ text, termId }: { text: string; termId: string }) {
  const pattern = memberNamePattern(termId);
  if (!pattern) return text;

  return text.split(pattern).map((part, index) => {
    const href = index % 2 === 1 ? memberPathByName(termId, part) : undefined;
    return href ? <Link key={index} href={href} prefetch={false}>{part}</Link> : part;
  });
}
