# Delivery Plan: Implement Dependent Claim Privacy

## Scenario Mapping

| Scenario ID | Requirement | Code to change | Unit test name | Gherkin scenario |
| --- | --- | --- | --- | --- |
| 001-US3-AS1 | 001-FR-011 | `src/claim-visibility.js`: `canViewDependentClaim` | 001-US3-AS1: visible routine claim, hidden sensitive claim for 16yo | @001-US3-AS1 @001-FR-012 |
| 001-US3-AS2 | 001-FR-011 | `src/claim-visibility.js`: `canViewDependentClaim` | 001-US3-AS2: hide claim when confidential status unknown | none |
| 001-US3-AS3 | 001-FR-011 | `src/claim-visibility.js`: `canViewDependentClaim` | 001-US3-AS3: hide all claims for 9yo with confidential request | @001-US3-AS3 @001-FR-011 |
| 001-US3-AS4 | 001-FR-012 | `src/claim-visibility.js`: `canViewDependentClaim` (via `src/claim-status.js` filtering) | 001-US3-AS4: list unchanged by adding hidden sensitive claim | @001-US3-AS4 @001-FR-012 |
| 001-US3-AS5 | 001-FR-012 | `src/claim-visibility.js`: `canViewDependentClaim` (via `src/claim-status.js` filtering and adult privacy message) | 001-US3-AS5: adult privacy message present regardless of claims | @001-US3-AS5 @001-FR-012 |
| 001-US3-AS6 | 001-FR-013 | `src/claim-visibility.js`: `canViewDependentClaim` (via `src/claim-status.js` lookup filtering) | 001-US3-AS6: 404 for hidden claim matches 404 for nonexistent claim | @001-US3-AS6 @001-FR-013 |

## Conflicts and Open Questions

None identified. The specification, feature file, and existing code are aligned:

- All six Gherkin scenarios are properly tagged with their corresponding scenario IDs
- Five Gherkin scenarios are tagged with requirement IDs (001-US3-AS2 has no Gherkin scenario tagged with the requirement in the feature file)
- The existing `src/claim-status.js` already filters through `canViewDependentClaim` before building responses, correctly implementing the "filter first" design decision
- The adult privacy message in `listDependentClaims` is conditional on age ≥ 18 and will be present regardless of visible claims, as required by FR-012
- The `findDependentClaim` lookup correctly returns a 404 for any claim not in the filtered visible set

**Note on 001-US3-AS2:** This scenario (hiding a claim when confidential status is unknown) is defined in the specification under 001-FR-011 but does not have a corresponding tagged Gherkin scenario in `claim-privacy.feature`. The unit test must cover this requirement, which is part of the "fail closed" design decision in the specification.

## Human review

Reviewed by: Kyle, Product Owner
Decision: Approved for test-first implementation
Checked: one row per scenario ID; only src/claim-visibility.js changes; no spec or feature edits