import assert from 'node:assert/strict';
import { validateDispatchInputs, verifyApprovalRecord } from '../scripts/security/verify-po-approval.mjs';

const VALID_SHA = 'a'.repeat(40);
const VALID_DIGEST = 'b'.repeat(64);
const VALID_URL = 'https://github.com/Kenbinhoainam/WebMinhDuc/pull/73#issuecomment-123456789';

// 1. Validate dispatch input constraints & injection defenses
{
  const ok = validateDispatchInputs({
    ACTION: 'release',
    EXPECTED_SHA: VALID_SHA,
    EXPECTED_ARTIFACT_SHA256: VALID_DIGEST,
    PO_APPROVAL_URL: VALID_URL,
    REASON: 'PO approved CMS V5.1 demo candidate for official prototype',
    ALLOWED_APPROVER: 'Kenbinhoainam',
  });
  assert.equal(ok.ok, true);

  for (const [label, patch] of [
    ['shell semicolon in reason', { REASON: 'ok; rm -rf /' }],
    ['backtick substitution in reason', { REASON: 'ok `id`' }],
    ['dollar paren substitution in reason', { REASON: 'ok $(whoami)' }],
    ['newline injection in reason', { REASON: 'ok\nINJECT=1' }],
    ['malicious approval URL host', { PO_APPROVAL_URL: 'https://evil.example/Kenbinhoainam/WebMinhDuc/issues/1#issuecomment-2' }],
    ['non-WebMinhDuc repository URL', { PO_APPROVAL_URL: 'https://github.com/Kenbinhoainam/OtherRepo/issues/1#issuecomment-2' }],
    ['bad SHA length', { EXPECTED_SHA: 'deadbeef' }],
    ['bad digest', { EXPECTED_ARTIFACT_SHA256: 'not-a-sha256' }],
    ['bad action', { ACTION: 'deploy_unapproved' }],
  ]) {
    const res = validateDispatchInputs({
      ACTION: 'release',
      EXPECTED_SHA: VALID_SHA,
      EXPECTED_ARTIFACT_SHA256: VALID_DIGEST,
      PO_APPROVAL_URL: VALID_URL,
      REASON: 'Valid release reason',
      ...patch,
    });
    assert.equal(res.ok, false, `Expected failure for ${label}`);
  }
}

// 2. Verify GitHub approval payload verification logic (author, SHAs, revocation)
async function runApiTests() {
  const baseEnv = {
    ACTION: 'release',
    EXPECTED_SHA: VALID_SHA,
    EXPECTED_ARTIFACT_SHA256: VALID_DIGEST,
    PO_APPROVAL_URL: VALID_URL,
    REASON: 'Release approved CMS V5.1 prototype',
    GH_TOKEN: 'dummy-test-token-not-real',
    ALLOWED_APPROVER: 'Kenbinhoainam',
  };

  const makeFetch = (status, jsonBody) => async () => ({
    ok: status >= 200 && status < 300,
    status,
    async json() {
      return jsonBody;
    },
  });

  // Valid approval passes
  const pass = await verifyApprovalRecord(baseEnv, {
    fetchImpl: makeFetch(200, {
      user: { login: 'Kenbinhoainam' },
      body: `APPROVED\nSource SHA: ${VALID_SHA}\nPages Artifact SHA-256: ${VALID_DIGEST}`,
    }),
  });
  assert.equal(pass.ok, true, 'Exact PO author + exact SHAs + APPROVED passes');

  // Non-PO author fails
  const wrongAuthor = await verifyApprovalRecord(baseEnv, {
    fetchImpl: makeFetch(200, {
      user: { login: 'random-contributor' },
      body: `APPROVED ${VALID_SHA} ${VALID_DIGEST}`,
    }),
  });
  assert.equal(wrongAuthor.ok, false);
  assert.equal(wrongAuthor.code, 'UNAUTHORIZED_APPROVER');

  // Wrong artifact checksum fails
  const wrongDigest = await verifyApprovalRecord(baseEnv, {
    fetchImpl: makeFetch(200, {
      user: { login: 'Kenbinhoainam' },
      body: `APPROVED ${VALID_SHA} ${'c'.repeat(64)}`,
    }),
  });
  assert.equal(wrongDigest.ok, false);
  assert.equal(wrongDigest.code, 'APPROVAL_ARTIFACT_SHA256_MISMATCH');

  // Revoked / superseded comment fails
  const revoked = await verifyApprovalRecord(baseEnv, {
    fetchImpl: makeFetch(200, {
      user: { login: 'Kenbinhoainam' },
      body: `APPROVED ${VALID_SHA} ${VALID_DIGEST}\nNote: SUPERSEDED by newer candidate`,
    }),
  });
  assert.equal(revoked.ok, false);
  assert.equal(revoked.code, 'APPROVAL_SUPERSEDED');

  // 404 from API fails closed
  const missing = await verifyApprovalRecord(baseEnv, {
    fetchImpl: makeFetch(404, { message: 'Not Found' }),
  });
  assert.equal(missing.ok, false);
  assert.equal(missing.code, 'GITHUB_API_ERROR');
}

await runApiTests();
console.log('PASS verify-po-approval: input injection defenses + GitHub approval verification');
