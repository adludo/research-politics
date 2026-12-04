// Dated ministry membership, independent of portfolio changes and shadow ministries.
const firstMinistry = [
  'daniel-andrews', 'jacinta-allan', 'lizzie-blandthorn', 'colin-brooks', 'anthony-carbines',
  'ben-carroll', 'lily-dambrosio', 'steve-dimopoulos', 'enver-erdogan', 'melissa-horne',
  'natalie-hutchins', 'sonya-kilkenny', 'tim-pallas', 'danny-pearson', 'harriet-shing',
  'ros-spence', 'ingrid-stitt', 'natalie-suleyman', 'jaclyn-symes', 'mary-anne-thomas',
  'gayle-tierney', 'gabrielle-williams',
];

const gazette = 'https://www.gazette.vic.gov.au/gazette';
const changes = [
  { on: '2022-12-14', add: firstMinistry, remove: [], source: `${gazette}/Gazettes2022/GG2022S701.pdf#page=2` },
  { on: '2023-10-02', add: ['vicki-ward'], remove: ['daniel-andrews'], source: 'https://www.vic.gov.au/ministerial-swearing-ceremony' },
  { on: '2024-12-19', add: ['nick-staikos'], remove: ['tim-pallas'], source: `${gazette}/Gazettes2024/GG2024S716.pdf#page=3` },
  { on: '2025-12-18', add: [], remove: ['natalie-hutchins'], source: `${gazette}/Gazettes2025/GG2025S726.pdf` },
  { on: '2026-04-21', add: ['paul-edbrooke', 'luba-grigorovitch', 'paul-hamer', 'michaela-settle'],
    remove: ['danny-pearson', 'mary-anne-thomas', 'gayle-tierney'], source: `${gazette}/Gazettes2026/GG2026S202.pdf` },
  { on: '2026-07-28', add: [], remove: ['jacinta-allan'], source: 'https://www.parliament.vic.gov.au/members/jacinta-allan/' },
  { on: '2026-08-04', add: ['tim-richardson'], remove: ['lily-dambrosio', 'harriet-shing'], source: `${gazette}/Gazettes2026/GG2026S431.pdf#page=5` },
];

export function getVictorianMinistry(on: string) {
  const memberIds = new Set<string>();
  let source: string | undefined;
  for (const change of changes) {
    if (change.on > on) break;
    for (const id of change.remove) memberIds.delete(id);
    for (const id of change.add) memberIds.add(id);
    source = change.source;
  }
  return { memberIds, source };
}
