import type { ElectionParty } from '../components/elections/types';
import { australianParties } from './elections/australia/parties';

export interface ElectionTerm {
  jurisdiction: string;
  electionOn: string;
}

interface ElectionDescriptor {
  name: string;
  title: string;
  description: string;
  date: string;
  country: string;
  level: 'national' | 'state';
  winner?: ElectionParty;
  precedingTerm?: ElectionTerm;
}

// Add one entry per election. The key is its public route slug.
export const elections: Readonly<Record<string, ElectionDescriptor>> = {
  'victoria-2026': {
    name: 'Victorian state election',
    title: '2026 Victorian state election',
    description: 'Enacted Victorian laws, party policies, verification findings and state budget figures for the 2026 state election.',
    date: '2026-11-28',
    country: 'australia',
    level: 'state',
    winner: australianParties.coalition,
    precedingTerm: { jurisdiction: 'AU-VIC', electionOn: '2022-11-26' },
  },
};

export function electionPath(slug: string) {
  return `/elections/${elections[slug].country}/${slug}/`;
}
