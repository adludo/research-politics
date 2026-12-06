import type { ElectionParty } from '../../../components/elections/types';

export const australianParties = {
  labor: { name: 'Labor', label: 'Labor', colour: '#c22430' },
  coalition: { name: 'Liberal—National Party Coalition', label: 'LNP Coalition', colour: '#2364b3' },
  greens: { name: 'Greens', label: 'Greens', colour: '#218039' },
  oneNation: { name: 'One Nation', label: 'One Nation', colour: '#cc5b09' },
} satisfies Record<string, ElectionParty>;
