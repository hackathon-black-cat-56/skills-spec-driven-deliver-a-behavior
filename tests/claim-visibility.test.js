import test from 'node:test';
import assert from 'node:assert/strict';
import { canViewDependentClaim } from '../src/claim-visibility.js';
import { listDependentClaims, findDependentClaim } from '../src/claim-status.js';

test('001-US3-AS1: visible routine claim, hidden sensitive claim for 16yo', async (t) => {
  // A 16-year-old dependent with known privacy facts and no confidential communication request
  // when a routine claim and a sensitive claim are evaluated
  // then the routine claim is visible and the sensitive claim is hidden
  
  assert.strictEqual(
    canViewDependentClaim({ age: 16, confidential: false, sensitive: false }),
    true,
    'routine (non-sensitive) claim for 16yo should be visible'
  );
  
  assert.strictEqual(
    canViewDependentClaim({ age: 16, confidential: false, sensitive: true }),
    false,
    'sensitive claim for 16yo should be hidden'
  );
});

test('001-US3-AS2: hide claim when confidential status unknown', async (t) => {
  // A 9-year-old dependent whose confidential communication request status is unknown
  // when a routine claim is evaluated
  // then the claim is hidden (fail closed policy)
  
  assert.strictEqual(
    canViewDependentClaim({ age: 9, confidential: undefined, sensitive: false }),
    false,
    'claim should be hidden when confidential status is unknown'
  );
  
  assert.strictEqual(
    canViewDependentClaim({ age: 9, confidential: null, sensitive: false }),
    false,
    'claim should be hidden when confidential is null'
  );
});

test('001-US3-AS3: hide all claims for 9yo with confidential request', async (t) => {
  // A 9-year-old dependent with a confidential communication request and two claims
  // when the subscriber lists the dependent's claims
  // then the response matches the response for a 9-year-old dependent with no claims
  
  const withClaims = listDependentClaims({
    authenticated: true,
    subscriber: true,
    dependent: { age: 9, confidential: true },
    claims: [
      { id: 'SYN-001', status: 'paid', billed: 150, planPaid: 150, sensitive: false },
      { id: 'SYN-002', status: 'paid', billed: 200, planPaid: 200, sensitive: true }
    ]
  });
  
  const noClaims = listDependentClaims({
    authenticated: true,
    subscriber: true,
    dependent: { age: 9, confidential: true },
    claims: []
  });
  
  assert.deepStrictEqual(
    withClaims,
    noClaims,
    'list response should be identical for dependent with confidential request regardless of claims'
  );
  assert.strictEqual(withClaims.claims.length, 0, 'claims array should be empty');
  assert.strictEqual(withClaims.count, 0, 'count should be 0');
  assert.strictEqual(withClaims.billed, 0, 'billed should be 0');
});

test('001-US3-AS4: list unchanged by adding hidden sensitive claim', async (t) => {
  // A 16-year-old dependent with a routine claim and a sensitive claim
  // when the list is compared with the list for the routine claim alone
  // then the two responses are identical
  
  const withBoth = listDependentClaims({
    authenticated: true,
    subscriber: true,
    dependent: { age: 16, confidential: false },
    claims: [
      { id: 'SYN-001', status: 'paid', billed: 150, planPaid: 150, sensitive: false },
      { id: 'SYN-002', status: 'paid', billed: 200, planPaid: 200, sensitive: true }
    ]
  });
  
  const withRoutineOnly = listDependentClaims({
    authenticated: true,
    subscriber: true,
    dependent: { age: 16, confidential: false },
    claims: [
      { id: 'SYN-001', status: 'paid', billed: 150, planPaid: 150, sensitive: false }
    ]
  });
  
  assert.deepStrictEqual(
    withBoth,
    withRoutineOnly,
    'adding a hidden sensitive claim should not change the list response'
  );
  assert.strictEqual(withBoth.claims.length, 1, 'should have one visible claim');
  assert.strictEqual(withBoth.count, 1, 'count should be 1');
  assert.strictEqual(withBoth.billed, 150, 'billed should include only routine claim');
  assert.strictEqual(withBoth.claims[0].id, 'SYN-001', 'visible claim should be the routine one');
});

test('001-US3-AS5: adult privacy message present regardless of claims', async (t) => {
  // A 19-year-old dependent
  // when the subscriber lists the dependent's claims once with two claims and once with none
  // then the two responses are identical and both carry the adult privacy message
  
  const withClaims = listDependentClaims({
    authenticated: true,
    subscriber: true,
    dependent: { age: 19, confidential: false },
    claims: [
      { id: 'SYN-001', status: 'paid', billed: 150, planPaid: 150, sensitive: false },
      { id: 'SYN-002', status: 'paid', billed: 200, planPaid: 200, sensitive: true }
    ]
  });
  
  const noClaims = listDependentClaims({
    authenticated: true,
    subscriber: true,
    dependent: { age: 19, confidential: false },
    claims: []
  });
  
  assert.deepStrictEqual(
    withClaims,
    noClaims,
    'list response should be identical for 19yo dependent regardless of claims'
  );
  assert.strictEqual(withClaims.claims.length, 0, 'claims array should be empty');
  assert.strictEqual(withClaims.count, 0, 'count should be 0');
  assert.strictEqual(withClaims.billed, 0, 'billed should be 0');
  assert.ok(withClaims.message, 'adult privacy message should be present');
  assert.strictEqual(
    withClaims.message,
    "Adult dependents' claims are private.",
    'adult privacy message should match'
  );
});

test('001-US3-AS6: 404 for hidden claim matches 404 for nonexistent claim', async (t) => {
  // A subscriber who cannot see a 16-year-old dependent's sensitive claim
  // when the subscriber looks up that claim and a claim ID that does not exist
  // then both responses have status 404 and the same body
  
  const hiddenClaimResult = findDependentClaim(
    {
      authenticated: true,
      subscriber: true,
      dependent: { age: 16, confidential: false },
      claims: [
        { id: 'SYN-001', status: 'paid', billed: 150, planPaid: 150, sensitive: true }
      ]
    },
    'SYN-001'
  );
  
  const nonexistentClaimResult = findDependentClaim(
    {
      authenticated: true,
      subscriber: true,
      dependent: { age: 16, confidential: false },
      claims: [
        { id: 'SYN-001', status: 'paid', billed: 150, planPaid: 150, sensitive: true }
      ]
    },
    'SYN-999'
  );
  
  assert.strictEqual(hiddenClaimResult.status, 404, 'hidden claim should return 404');
  assert.strictEqual(nonexistentClaimResult.status, 404, 'nonexistent claim should return 404');
  assert.deepStrictEqual(
    hiddenClaimResult.body,
    nonexistentClaimResult.body,
    'hidden claim and nonexistent claim should return identical 404 bodies'
  );
  assert.strictEqual(
    hiddenClaimResult.body.message,
    "We can't find this claim.",
    '404 body should contain expected message'
  );
});
