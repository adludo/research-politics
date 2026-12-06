const dataPaths = new Set([
  'data/elections/australia/victoria/victoria-2026/comparison.json',
  'data/victoria-2026.json',
]);

export function getVictoria2026PolicyLocation(location: string) {
  const hashIndex = location.indexOf('#');
  if (hashIndex === -1 || !dataPaths.has(location.slice(0, hashIndex))) return;

  const claim = /^(\/sections\/\d+\/parties\/\d+\/claims\/\d+)(?= |$)(?: \(assertion \d+; (.+)\)$)?/.exec(location.slice(hashIndex + 1));
  if (claim) return { pointer: claim[1], party: claim[2] };
}
