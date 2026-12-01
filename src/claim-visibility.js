// Decides whether a subscriber may see one claim of a dependent.
// The approved rules are in openspec/changes/implement-dependent-privacy/specs/member-claim-privacy/spec.md.
export function canViewDependentClaim({ age, confidential, sensitive }) {
  // Fail closed: hide if any fact is unknown
  if (!Number.isInteger(age) || age < 0) return false;
  if (confidential === undefined || confidential === null) return false;
  if (sensitive === undefined || sensitive === null) return false;

  // Hide all claims of dependents with confidential communication request
  if (confidential === true) return false;

  // Hide all claims of adult dependents (18+)
  if (age >= 18) return false;

  // Show all claims of dependents under 13
  if (age < 13) return true;

  // For ages 13-17: show only non-sensitive claims
  if (age >= 13 && age < 18) return !sensitive;

  return false;
}
