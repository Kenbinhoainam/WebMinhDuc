#!/usr/bin/env node
/**
 * Fail-closed validator for Manual PO Approval before Live GitHub Pages deployment/rollback.
 * Never prints tokens or secrets. Accepts dependencies for deterministic unit testing.
 */
import { pathToFileURL } from 'node:url';

const SHA1_RE = /^[0-9a-f]{40}$/;
const SHA256_RE = /^[0-9a-f]{64}$/;
const SAFE_REASON_RE = /^[^\u0000-\u001F\u007F`$<>\\|;]{3,240}$/;
const APPROVAL_URL_RE =
  /^https:\/\/github\.com\/Kenbinhoainam\/(WebMinhDuc)\/(issues|pull)\/(\d+)#(issuecomment|pullrequestreview)-(\d+)$/;

export function parseApprovalUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  const m = APPROVAL_URL_RE.exec(trimmed);
  if (!m) return null;
  return {
    owner: 'Kenbinhoainam',
    repo: m[1],
    kind: m[2],
    number: m[3],
    fragmentType: m[4],
    recordId: m[5],
    url: trimmed,
  };
}

export function validateDispatchInputs(env = process.env) {
  const action = String(env.ACTION || '').trim();
  const sourceSha = String(env.EXPECTED_SHA || '').trim();
  const expectedArtifactSha256 = String(env.EXPECTED_ARTIFACT_SHA256 || '').trim();
  const poApprovalUrl = String(env.PO_APPROVAL_URL || '').trim();
  const reason = String(env.REASON || '').trim();
  const allowedApprover = String(env.ALLOWED_APPROVER || 'Kenbinhoainam').trim();

  if (action !== 'release' && action !== 'rollback') {
    return { ok: false, code: 'INVALID_ACTION', error: `Unsupported action "${action}". Expected "release" or "rollback".` };
  }
  if (!SHA1_RE.test(sourceSha)) {
    return { ok: false, code: 'INVALID_SHA', error: 'EXPECTED_SHA must be a lowercase 40-char commit SHA.' };
  }
  if (!SHA256_RE.test(expectedArtifactSha256)) {
    return {
      ok: false,
      code: 'INVALID_ARTIFACT_SHA256',
      error: 'EXPECTED_ARTIFACT_SHA256 must be a lowercase 64-char SHA-256 hex digest.',
    };
  }
  const parsedUrl = parseApprovalUrl(poApprovalUrl);
  if (!parsedUrl) {
    return {
      ok: false,
      code: 'INVALID_APPROVAL_URL',
      error:
        'PO_APPROVAL_URL must point to an exact GitHub Issue/PR comment or PR review under Kenbinhoainam/WebMinhDuc.',
    };
  }
  if (parsedUrl.fragmentType === 'pullrequestreview' && parsedUrl.kind !== 'pull') {
    return {
      ok: false,
      code: 'INVALID_APPROVAL_URL',
      error: 'pullrequestreview fragment is valid only on /pull/<n> URLs.',
    };
  }
  if (!SAFE_REASON_RE.test(reason)) {
    return {
      ok: false,
      code: 'INVALID_REASON',
      error: 'REASON must be 3..240 printable characters without control characters or shell metacharacters (`$<>\\|;).',
    };
  }
  if (!/^[A-Za-z0-9-]{1,39}$/.test(allowedApprover)) {
    return { ok: false, code: 'INVALID_APPROVER', error: 'ALLOWED_APPROVER is malformed.' };
  }

  return {
    ok: true,
    action,
    sourceSha,
    expectedArtifactSha256,
    reason,
    allowedApprover,
    parsedUrl,
  };
}

export function verifyApprovalCommentPayload(payload, validated) {
  if (!payload || typeof payload !== 'object') {
    return { ok: false, code: 'APPROVAL_RECORD_MISSING', error: 'Approval record payload missing.' };
  }
  const author = String(payload.user?.login || '').trim();
  if (!author || author.toLowerCase() !== validated.allowedApprover.toLowerCase()) {
    return {
      ok: false,
      code: 'UNAUTHORIZED_APPROVER',
      error: `Approval author "${author || 'unknown'}" does not match required approver "${validated.allowedApprover}".`,
    };
  }
  if (validated.parsedUrl.fragmentType === 'pullrequestreview' && payload.state && payload.state !== 'APPROVED') {
    return {
      ok: false,
      code: 'REVIEW_NOT_APPROVED',
      error: `Pull request review state is "${payload.state}", expected "APPROVED".`,
    };
  }

  const body = String(payload.body || '');
  if (!body.includes(validated.sourceSha)) {
    return {
      ok: false,
      code: 'APPROVAL_SHA_MISMATCH',
      error: `Approval record does not reference exact source SHA ${validated.sourceSha}.`,
    };
  }
  if (!body.includes(validated.expectedArtifactSha256)) {
    return {
      ok: false,
      code: 'APPROVAL_ARTIFACT_SHA256_MISMATCH',
      error: `Approval record does not reference exact artifact SHA-256 ${validated.expectedArtifactSha256}.`,
    };
  }

  const hasApprovalVerb = /\b(?:APPROVED|APPROVE)\b|PH[ÊE]\s*DUY[ỆE]T/i.test(body);
  if (!hasApprovalVerb && validated.parsedUrl.fragmentType !== 'pullrequestreview') {
    return {
      ok: false,
      code: 'MISSING_APPROVAL_DECISION',
      error: 'Approval comment lacks explicit APPROVED / PHÊ DUYỆT confirmation.',
    };
  }
  if (/\b(?:REVOKED|SUPERSEDED|REJECTED|DO\s+NOT\s+DEPLOY)\b/i.test(body)) {
    return {
      ok: false,
      code: 'APPROVAL_SUPERSEDED',
      error: 'Referenced PO approval record contains REVOKED/SUPERSEDED/REJECTED notice.',
    };
  }

  return {
    ok: true,
    approver: author,
    recordUrl: validated.parsedUrl.url,
    action: validated.action,
    sourceSha: validated.sourceSha,
    expectedArtifactSha256: validated.expectedArtifactSha256,
  };
}

export async function verifyApprovalRecord(env = process.env, opts = {}) {
  const validated = validateDispatchInputs(env);
  if (!validated.ok) return validated;

  const token = String(env.GH_TOKEN || '').trim();
  if (!token) {
    return { ok: false, code: 'MISSING_GH_TOKEN', error: 'GH_TOKEN is required to verify GitHub approval record.' };
  }

  const fetchImpl = opts.fetchImpl || globalThis.fetch;
  if (typeof fetchImpl !== 'function') {
    return { ok: false, code: 'NO_FETCH', error: 'Fetch API unavailable.' };
  }

  const { owner, repo, number, fragmentType, recordId } = validated.parsedUrl;
  const apiUrl =
    fragmentType === 'pullrequestreview'
      ? `https://api.github.com/repos/${owner}/${repo}/pulls/${number}/reviews/${recordId}`
      : `https://api.github.com/repos/${owner}/${repo}/issues/comments/${recordId}`;

  const resp = await fetchImpl(apiUrl, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'minhducweb-release-verifier',
    },
  });

  if (!resp.ok) {
    return {
      ok: false,
      code: 'GITHUB_API_ERROR',
      error: `Failed to fetch approval record (${resp.status}). Ensure GH_TOKEN has read permission on ${owner}/${repo}.`,
    };
  }

  const payload = await resp.json();
  return verifyApprovalCommentPayload(payload, validated);
}

async function main() {
  const result = await verifyApprovalRecord(process.env);
  console.log(JSON.stringify(result, null, 2));
  if (!result.ok) {
    process.exit(1);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
