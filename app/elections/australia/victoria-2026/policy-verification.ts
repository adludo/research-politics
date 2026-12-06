import { getVictoria2026PolicyLocation } from '../../../../data/elections/australia/victoria/victoria-2026/policy-location';
import { electionPath } from '../../../../data/elections';
import { getVerificationRuns } from '../../../../data/verification-log';
import { findingAnchor, issueKinds, verificationRunHref } from '../../../../data/verification-status';
import type { PolicyVerification } from '../../../../components/policies/types';

// Archived runs still name the original route.
const targets = ['/elections/victoria-2026', electionPath('victoria-2026').slice(0, -1)];

export function getPolicyVerification() {
  const runs = getVerificationRuns()
    .filter(run => targets.some(target => [target, `${target}/`, `app${target}/page.tsx`].includes(run.target)))
    .sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt));
  const policies = new Map<string, PolicyVerification>();
  const seen = new Set<string>();
  const priority = { conflict: 2, gap: 1, supported: 0 };

  for (const run of runs) {
    for (const finding of run.findings) {
      const location = getVictoria2026PolicyLocation(finding.location);
      if (!location || seen.has(finding.claimId)) continue;
      seen.add(finding.claimId);

      const policy = location.pointer;
      const current = policies.get(policy);
      const kind = issueKinds[finding.status] ?? 'supported';
      if (current && priority[issueKinds[current.status] ?? 'supported'] >= priority[kind]) continue;

      policies.set(policy, {
        status: finding.status,
        href: `${verificationRunHref(run.id)}#${encodeURIComponent(findingAnchor(run.id, finding.claimId))}`,
      });
    }
  }

  return policies;
}
