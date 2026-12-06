import assert from 'node:assert/strict';
import {
  stripNonDirectiveMarkdown,
  validateDispatchInputs,
  verifyApprovalRecord,
} from '../scripts/security/verify-po-approval.mjs';

const VALID_SHA = 'a'.repeat(40);
const OTHER_SHA = 'd'.repeat(40);
const VALID_DIGEST = 'b'.repeat(64);
const COMMENT_ID = '123456789';
const VALID_URL = `https://github.com/Kenbinhoainam/WebMinhDuc/pull/73#issuecomment-${COMMENT_ID}`;
const VALID_ISSUE_API = 'https://api.github.com/repos/Kenbinhoainam/WebMinhDuc/issues/73';
const VALID_COMMENTS_API = 'https://api.github.com/repos/Kenbinhoainam/WebMinhDuc/issues/73/comments?per_page=100';

function structuredApprovalBody(overrides = {}) {
  const fields = {
    PO_DECISION: 'APPROVED',
    ACTION: 'release',
    TARGET: 'official-github-pages',
    SOURCE_SHA: VALID_SHA,
    ARTIFACT_SHA256: VALID_DIGEST,
    ...overrides,
  };
  return [
    `PO_DECISION: ${fields.PO_DECISION}`,
    `ACTION: ${fields.ACTION}`,
    `TARGET: ${fields.TARGET}`,
    `SOURCE_SHA: ${fields.SOURCE_SHA}`,
    `ARTIFACT_SHA256: ${fields.ARTIFACT_SHA256}`,
  ].join('\n');
}

function makeRouterFetch(recordStatus, recordBody, commentsStatus = 200, commentsList = []) {
  return async (url) => {
    if (String(url).startsWith('https://api.github.com/repos/Kenbinhoainam/WebMinhDuc/issues/comments/')) {
      return {
        ok: recordStatus >= 200 && recordStatus < 300,
        status: recordStatus,
        headers: new Headers(),
        async json() {
          return recordBody;
        },
      };
    }
    if (String(url).startsWith('https://api.github.com/repos/Kenbinhoainam/WebMinhDuc/issues/73/comments')) {
      return {
        ok: commentsStatus >= 200 && commentsStatus < 300,
        status: commentsStatus,
        headers: new Headers(),
        async json() {
          return commentsList;
        },
      };
    }
    if (String(url).startsWith('https://api.github.com/repos/Kenbinhoainam/WebMinhDuc/pulls/73/reviews/')) {
      return {
        ok: recordStatus >= 200 && recordStatus < 300,
        status: recordStatus,
        headers: new Headers(),
        async json() {
          return recordBody;
        },
      };
    }
    throw new Error(`Unexpected API URL in test: ${url}`);
  };
}

// 1. Validate dispatch input constraints & injection defenses
{
  const ok = validateDispatchInputs({
    ACTION: 'release',
    EXPECTED_SHA: VALID_SHA,
    EXPECTED_ARTIFACT_SHA256: VALID_DIGEST,
    EXPECTED_TARGET: 'official-github-pages',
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
    ['bad target', { EXPECTED_TARGET: 'Bad Target!' }],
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

// 2. Markdown stripping checks
{
  const stripped = stripNonDirectiveMarkdown([
    'Template example:',
    '```text',
    'PO_DECISION: APPROVED',
    'ACTION: release',
    '```',
    '> PO_DECISION: APPROVED',
    '~~~',
    'SOURCE_SHA: ' + VALID_SHA,
    '~~~',
    'Outside text',
  ].join('\n'));
  assert.ok(!stripped.includes('PO_DECISION: APPROVED'));
  assert.ok(!stripped.includes(VALID_SHA));
  assert.ok(stripped.includes('Outside text'));
}

// 3. Full API verification scenarios (binding, association, fenced exclusion, negation, revocation)
async function runApiTests() {
  const baseEnv = {
    ACTION: 'release',
    EXPECTED_SHA: VALID_SHA,
    EXPECTED_ARTIFACT_SHA256: VALID_DIGEST,
    EXPECTED_TARGET: 'official-github-pages',
    PO_APPROVAL_URL: VALID_URL,
    REASON: 'Release approved CMS V5.1 prototype',
    GH_TOKEN: 'dummy-test-token-not-real',
    ALLOWED_APPROVER: 'Kenbinhoainam',
  };

  const validRecord = {
    id: Number(COMMENT_ID),
    html_url: VALID_URL,
    issue_url: VALID_ISSUE_API,
    created_at: '2026-12-06T16:00:00Z',
    user: { login: 'Kenbinhoainam' },
    body: structuredApprovalBody(),
  };

  // Valid structured release approval passes
  const pass = await verifyApprovalRecord(baseEnv, {
    fetchImpl: makeRouterFetch(200, validRecord, 200, [validRecord]),
  });
  assert.equal(pass.ok, true, 'Exact PO author + association + structured release approval passes');

  // Valid structured rollback approval passes
  const rollbackRecord = {
    ...validRecord,
    body: structuredApprovalBody({ ACTION: 'rollback' }),
  };
  const rollbackPass = await verifyApprovalRecord(
    { ...baseEnv, ACTION: 'rollback' },
    { fetchImpl: makeRouterFetch(200, rollbackRecord, 200, [rollbackRecord]) },
  );
  assert.equal(rollbackPass.ok, true, 'Exact structured rollback approval passes');

  // Cross-action replay (release comment used for rollback dispatch) fails
  const crossAction = await verifyApprovalRecord(
    { ...baseEnv, ACTION: 'rollback' },
    { fetchImpl: makeRouterFetch(200, validRecord, 200, [validRecord]) },
  );
  assert.equal(crossAction.ok, false);
  assert.equal(crossAction.code, 'APPROVAL_ACTION_MISMATCH');

  // Wrong target fails
  const wrongTarget = await verifyApprovalRecord(baseEnv, {
    fetchImpl: makeRouterFetch(
      200,
      { ...validRecord, body: structuredApprovalBody({ TARGET: 'hosted-preview' }) },
      200,
      [],
    ),
  });
  assert.equal(wrongTarget.ok, false);
  assert.equal(wrongTarget.code, 'APPROVAL_TARGET_MISMATCH');

  // Wrong PR/Issue association fails (comment belongs to Issue #12, not PR #73)
  const wrongIssueAssoc = await verifyApprovalRecord(baseEnv, {
    fetchImpl: makeRouterFetch(
      200,
      {
        ...validRecord,
        issue_url: 'https://api.github.com/repos/Kenbinhoainam/WebMinhDuc/issues/12',
        html_url: 'https://github.com/Kenbinhoainam/WebMinhDuc/issues/12#issuecomment-123456789',
      },
      200,
      [],
    ),
  });
  assert.equal(wrongIssueAssoc.ok, false);
  assert.equal(wrongIssueAssoc.code, 'APPROVAL_ASSOCIATION_MISMATCH');

  // Instructional template inside fenced code block or blockquote MUST fail
  const fencedOnly = await verifyApprovalRecord(baseEnv, {
    fetchImpl: makeRouterFetch(
      200,
      {
        ...validRecord,
        body: [
          'PO must post:',
          '```text',
          structuredApprovalBody(),
          '```',
          '> PO_DECISION: APPROVED',
        ].join('\n'),
      },
      200,
      [],
    ),
  });
  assert.equal(fencedOnly.ok, false);
  assert.equal(fencedOnly.code, 'MISSING_STRUCTURED_DIRECTIVE');

  // Duplicate conflicting directives fail
  const dupDirective = await verifyApprovalRecord(baseEnv, {
    fetchImpl: makeRouterFetch(
      200,
      {
        ...validRecord,
        body: `${structuredApprovalBody()}\nACTION: rollback`,
      },
      200,
      [],
    ),
  });
  assert.equal(dupDirective.ok, false);
  assert.equal(dupDirective.code, 'DUPLICATE_APPROVAL_DIRECTIVE');

  // In-comment negation phrases fail
  for (const phrase of ['NOT APPROVED', 'DO NOT DEPLOY', 'REVOKED', 'KHÔNG PHÊ DUYỆT']) {
    const negated = await verifyApprovalRecord(baseEnv, {
      fetchImpl: makeRouterFetch(
        200,
        {
          ...validRecord,
          body: `${structuredApprovalBody()}\nNote: ${phrase}`,
        },
        200,
        [],
      ),
    });
    assert.equal(negated.ok, false, `Expected negation fail for ${phrase}`);
    assert.equal(negated.code, 'APPROVAL_NEGATED_OR_REVOKED');
  }

  // Subsequent PO comment with PO_DECISION: REVOKED fails
  const revokedLater = await verifyApprovalRecord(baseEnv, {
    fetchImpl: makeRouterFetch(200, validRecord, 200, [
      validRecord,
      {
        id: 123456790,
        created_at: '2026-12-06T16:05:00Z',
        html_url: 'https://github.com/Kenbinhoainam/WebMinhDuc/pull/73#issuecomment-123456790',
        user: { login: 'Kenbinhoainam' },
        body: `PO_DECISION: REVOKED\nSOURCE_SHA: ${VALID_SHA}`,
      },
    ]),
  });
  assert.equal(revokedLater.ok, false);
  assert.equal(revokedLater.code, 'APPROVAL_REVOKED_BY_SUBSEQUENT_COMMENT');

  // Subsequent PO comment revoking a DIFFERENT SHA does NOT revoke current SHA
  const revokedDifferentSha = await verifyApprovalRecord(baseEnv, {
    fetchImpl: makeRouterFetch(200, validRecord, 200, [
      validRecord,
      {
        id: 123456791,
        created_at: '2026-12-06T16:05:00Z',
        html_url: 'https://github.com/Kenbinhoainam/WebMinhDuc/pull/73#issuecomment-123456791',
        user: { login: 'Kenbinhoainam' },
        body: `PO_DECISION: REVOKED\nSOURCE_SHA: ${OTHER_SHA}`,
      },
    ]),
  });
  assert.equal(revokedDifferentSha.ok, true);

  // Subsequent non-approver comment saying REVOKED cannot DoS PO approval
  const nonPoRevoke = await verifyApprovalRecord(baseEnv, {
    fetchImpl: makeRouterFetch(200, validRecord, 200, [
      validRecord,
      {
        id: 123456792,
        created_at: '2026-12-06T16:05:00Z',
        html_url: 'https://github.com/Kenbinhoainam/WebMinhDuc/pull/73#issuecomment-123456792',
        user: { login: 'random-user' },
        body: `PO_DECISION: REVOKED\nSOURCE_SHA: ${VALID_SHA}`,
      },
    ]),
  });
  assert.equal(nonPoRevoke.ok, true);

  // Subsequent PO comment mentioning REVOKED only inside a fenced example is ignored
  const fencedLater = await verifyApprovalRecord(baseEnv, {
    fetchImpl: makeRouterFetch(200, validRecord, 200, [
      validRecord,
      {
        id: 123456793,
        created_at: '2026-12-06T16:06:00Z',
        html_url: 'https://github.com/Kenbinhoainam/WebMinhDuc/pull/73#issuecomment-123456793',
        user: { login: 'Kenbinhoainam' },
        body: `Example:\n\`\`\`text\nPO_DECISION: REVOKED\nSOURCE_SHA: ${VALID_SHA}\n\`\`\``,
      },
    ]),
  });
  assert.equal(fencedLater.ok, true);

  // Subsequent comments API failure fails closed
  const commentsApiErr = await verifyApprovalRecord(baseEnv, {
    fetchImpl: makeRouterFetch(200, validRecord, 500, { message: 'Server Error' }),
  });
  assert.equal(commentsApiErr.ok, false);
  assert.equal(commentsApiErr.code, 'GITHUB_API_REVOCATION_CHECK_ERROR');

  // Non-PO author fails
  const wrongAuthor = await verifyApprovalRecord(baseEnv, {
    fetchImpl: makeRouterFetch(200, { ...validRecord, user: { login: 'random-contributor' } }, 200, []),
  });
  assert.equal(wrongAuthor.ok, false);
  assert.equal(wrongAuthor.code, 'UNAUTHORIZED_APPROVER');

  // Wrong artifact checksum fails
  const wrongDigest = await verifyApprovalRecord(baseEnv, {
    fetchImpl: makeRouterFetch(
      200,
      { ...validRecord, body: structuredApprovalBody({ ARTIFACT_SHA256: 'c'.repeat(64) }) },
      200,
      [],
    ),
  });
  assert.equal(wrongDigest.ok, false);
  assert.equal(wrongDigest.code, 'APPROVAL_ARTIFACT_SHA256_MISMATCH');

  // 404 from API fails closed
  const missing = await verifyApprovalRecord(baseEnv, {
    fetchImpl: makeRouterFetch(404, { message: 'Not Found' }, 200, []),
  });
  assert.equal(missing.ok, false);
  assert.equal(missing.code, 'GITHUB_API_ERROR');
  assert.equal(VALID_COMMENTS_API.includes('/issues/73/comments'), true);
}

await runApiTests();
console.log('PASS verify-po-approval: structured action/target/SHA/hash, PR association, fenced exclusion & revocation checks');
