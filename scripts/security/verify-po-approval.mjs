#!/usr/bin/env node
/**
 * Fail-closed validator for Manual PO Approval before Live GitHub Pages deployment/rollback.
 * Enforces PR/Issue-comment association, structured 5-line directive binding,
 * fenced/blockquote exclusion, in-comment negation checks, and subsequent revocation scanning.
 * Never prints tokens or secrets. Accepts dependencies for deterministic unit testing.
 */
import { pathToFileURL } from 'node:url';

const SHA1_RE = /^[0-9a-f]{40}$/;
const SHA256_RE = /^[0-9a-f]{64}$/;
const TARGET_RE = /^[a-z0-9-]{3,64}$/;
const SAFE_REASON_RE = /^[^\u0000-\u001F\u007F`$<>\\|;]{3,240}$/;
const APPROVAL_URL_RE =
  /^https:\/\/github\.com\/Kenbinhoainam\/(WebMinhDuc)\/(issues|pull)\/(\d+)#(issuecomment|pullrequestreview)-(\d+)$/;

const DIRECTIVE_RE = /^\s*(PO_DECISION|ACTION|TARGET|SOURCE_SHA|ARTIFACT_SHA256)\s*:\s*([^\r\n]+?)\s*$/i;
const REQUIRED_DIRECTIVES = ['PO_DECISION', 'ACTION', 'TARGET', 'SOURCE_SHA', 'ARTIFACT_SHA256'];
const NEGATION_RE =
  /\b(?:NOT\s+APPROVED|UNAPPROVED|DISAPPROVED|REVOKED|SUPERSEDED|REJECTED|CANCELLED|CANCELED|WITHDRAWN|HOLD|DO\s+NOT\s+(?:DEPLOY|RELEASE|ROLLBACK))\b|KH[ÔO]NG\s+PH[ÊE]\s*DUY[ỆE]T|H[ỦU]Y\s+PH[ÊE]\s*DUY[ỆE]T|THU\s+H[ỒO]I/i;
const SUBSEQUENT_REVOCATION_VERB_RE =
  /\b(?:REVOKED|REVOKE|SUPERSEDED|REJECTED|CANCELLED|CANCELED|WITHDRAWN|DO\s+NOT\s+(?:DEPLOY|RELEASE|ROLLBACK))\b|KH[ÔO]NG\s+PH[ÊE]\s*DUY[ỆE]T|H[ỦU]Y\s+PH[ÊE]\s*DUY[ỆE]T|THU\s+H[ỒO]I/i;
const STRUCTURED_REVOKE_DECISION_RE =
  /^\s*PO_DECISION\s*:\s*(?:REVOKED|REJECTED|SUPERSEDED|CANCELLED|CANCELED|WITHDRAWN|HOLD)\b/im;
const SOURCE_SHA_LINE_RE = /^\s*SOURCE_SHA\s*:\s*([0-9a-f]{40})\s*$/im;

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

/**
 * Strips fenced code blocks (``` / ~~~) and Markdown blockquote lines (>)
 * in linear time so instructional templates or quoted examples cannot match as live directives.
 */
export function stripNonDirectiveMarkdown(rawBody) {
  const lines = String(rawBody || '').split(/\r?\n/);
  const kept = [];
  let fenceChar = '';
  let fenceLen = 0;

  for (const line of lines) {
    const trimmed = line.trimStart();
    if (!fenceChar) {
      const openMatch = /^(`{3,}|~{3,})/.exec(trimmed);
      if (openMatch) {
        fenceChar = openMatch[1][0];
        fenceLen = openMatch[1].length;
        continue;
      }
      if (/^>/.test(trimmed)) {
        continue;
      }
      kept.push(line);
    } else {
      const closeMatch = /^(`{3,}|~{3,})\s*$/.exec(trimmed);
      if (closeMatch && closeMatch[1][0] === fenceChar && closeMatch[1].length >= fenceLen) {
        fenceChar = '';
        fenceLen = 0;
      }
    }
  }
  return kept.join('\n');
}

export function parseStructuredApprovalDirectives(strippedBody) {
  const directives = new Map();
  const lines = String(strippedBody || '').split(/\r?\n/);

  for (const line of lines) {
    const m = DIRECTIVE_RE.exec(line);
    if (!m) continue;
    const key = m[1].toUpperCase();
    const val = m[2].trim();
    if (directives.has(key)) {
      return {
        ok: false,
        code: 'DUPLICATE_APPROVAL_DIRECTIVE',
        error: `Approval record contains duplicate ${key} directive.`,
      };
    }
    directives.set(key, val);
  }

  for (const key of REQUIRED_DIRECTIVES) {
    if (!directives.has(key) || !directives.get(key)) {
      return {
        ok: false,
        code: 'MISSING_STRUCTURED_DIRECTIVE',
        error: `Approval record lacks required structured directive ${key}.`,
      };
    }
  }

  return { ok: true, directives: Object.fromEntries(directives.entries()) };
}

export function validateDispatchInputs(env = process.env) {
  const action = String(env.ACTION || '').trim();
  const sourceSha = String(env.EXPECTED_SHA || '').trim();
  const expectedArtifactSha256 = String(env.EXPECTED_ARTIFACT_SHA256 || '').trim();
  const expectedTarget = String(env.EXPECTED_TARGET || 'official-github-pages').trim();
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
  if (!TARGET_RE.test(expectedTarget)) {
    return {
      ok: false,
      code: 'INVALID_TARGET',
      error: 'EXPECTED_TARGET must match ^[a-z0-9-]{3,64}$.',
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
    expectedTarget,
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

  const { owner, repo, number, fragmentType, recordId, url } = validated.parsedUrl;
  if (String(payload.id ?? '') !== recordId) {
    return {
      ok: false,
      code: 'APPROVAL_ASSOCIATION_MISMATCH',
      error: `Approval payload id (${String(payload.id ?? '')}) does not match URL record id ${recordId}.`,
    };
  }
  if (String(payload.html_url || '') !== url) {
    return {
      ok: false,
      code: 'APPROVAL_ASSOCIATION_MISMATCH',
      error: `Approval html_url "${String(payload.html_url || '')}" does not match expected PO_APPROVAL_URL "${url}".`,
    };
  }
  if (fragmentType === 'issuecomment') {
    const expectedIssueApi = `https://api.github.com/repos/${owner}/${repo}/issues/${number}`;
    if (String(payload.issue_url || '') !== expectedIssueApi) {
      return {
        ok: false,
        code: 'APPROVAL_ASSOCIATION_MISMATCH',
        error: `Comment issue_url "${String(payload.issue_url || '')}" does not match ${expectedIssueApi}.`,
      };
    }
  } else if (fragmentType === 'pullrequestreview') {
    const expectedPrApi = `https://api.github.com/repos/${owner}/${repo}/pulls/${number}`;
    if (String(payload.pull_request_url || '') !== expectedPrApi) {
      return {
        ok: false,
        code: 'APPROVAL_ASSOCIATION_MISMATCH',
        error: `Review pull_request_url "${String(payload.pull_request_url || '')}" does not match ${expectedPrApi}.`,
      };
    }
    if (payload.state !== 'APPROVED') {
      return {
        ok: false,
        code: 'REVIEW_NOT_APPROVED',
        error: `Pull request review state is "${String(payload.state || '')}", expected "APPROVED".`,
      };
    }
  }

  const strippedBody = stripNonDirectiveMarkdown(payload.body);
  if (NEGATION_RE.test(strippedBody)) {
    return {
      ok: false,
      code: 'APPROVAL_NEGATED_OR_REVOKED',
      error: 'Referenced PO approval record contains explicit negation or revocation language.',
    };
  }

  const parsedDirectives = parseStructuredApprovalDirectives(strippedBody);
  if (!parsedDirectives.ok) {
    return parsedDirectives;
  }
  const { PO_DECISION, ACTION, TARGET, SOURCE_SHA, ARTIFACT_SHA256 } = parsedDirectives.directives;

  if (PO_DECISION.toUpperCase() !== 'APPROVED') {
    return {
      ok: false,
      code: 'MISSING_OR_INVALID_PO_DECISION',
      error: `PO_DECISION must be APPROVED (received "${PO_DECISION}").`,
    };
  }
  if (ACTION.toLowerCase() !== validated.action) {
    return {
      ok: false,
      code: 'APPROVAL_ACTION_MISMATCH',
      error: `Approval ACTION "${ACTION}" does not match workflow action "${validated.action}".`,
    };
  }
  if (TARGET.toLowerCase() !== validated.expectedTarget) {
    return {
      ok: false,
      code: 'APPROVAL_TARGET_MISMATCH',
      error: `Approval TARGET "${TARGET}" does not match expected target "${validated.expectedTarget}".`,
    };
  }
  if (SOURCE_SHA !== validated.sourceSha) {
    return {
      ok: false,
      code: 'APPROVAL_SHA_MISMATCH',
      error: `Approval SOURCE_SHA "${SOURCE_SHA}" does not match expected SHA "${validated.sourceSha}".`,
    };
  }
  if (ARTIFACT_SHA256 !== validated.expectedArtifactSha256) {
    return {
      ok: false,
      code: 'APPROVAL_ARTIFACT_SHA256_MISMATCH',
      error: `Approval ARTIFACT_SHA256 "${ARTIFACT_SHA256}" does not match expected digest "${validated.expectedArtifactSha256}".`,
    };
  }

  return {
    ok: true,
    approver: author,
    recordUrl: validated.parsedUrl.url,
    action: validated.action,
    target: validated.expectedTarget,
    sourceSha: validated.sourceSha,
    expectedArtifactSha256: validated.expectedArtifactSha256,
    createdAt: String(payload.created_at || payload.submitted_at || ''),
  };
}

function isCommentAfterApproval(comment, approvalRecordId, approvalCreatedAt) {
  if (!comment || String(comment.id ?? '') === approvalRecordId) return false;
  const approvalTs = Date.parse(approvalCreatedAt || '');
  const commentTs = Date.parse(String(comment.created_at || ''));
  if (Number.isFinite(approvalTs) && Number.isFinite(commentTs)) {
    if (commentTs > approvalTs) return true;
    if (commentTs < approvalTs) return false;
  }
  const approvalNum = Number(approvalRecordId);
  const commentNum = Number(comment.id);
  return Number.isFinite(approvalNum) && Number.isFinite(commentNum) && commentNum > approvalNum;
}

export function checkSubsequentRevocationComments(comments, approvalPayload, validated) {
  const approvalCreatedAt = String(approvalPayload.created_at || approvalPayload.submitted_at || '');
  const { recordId } = validated.parsedUrl;

  for (const comment of comments || []) {
    const author = String(comment?.user?.login || '').trim();
    if (!author || author.toLowerCase() !== validated.allowedApprover.toLowerCase()) {
      continue;
    }
    if (!isCommentAfterApproval(comment, recordId, approvalCreatedAt)) {
      continue;
    }
    const stripped = stripNonDirectiveMarkdown(comment.body);
    if (!stripped.trim()) continue;

    if (STRUCTURED_REVOKE_DECISION_RE.test(stripped)) {
      const shaMatch = SOURCE_SHA_LINE_RE.exec(stripped);
      if (!shaMatch || shaMatch[1] === validated.sourceSha) {
        return {
          ok: false,
          code: 'APPROVAL_REVOKED_BY_SUBSEQUENT_COMMENT',
          error: `PO approval was revoked by subsequent comment ${String(comment.html_url || comment.id)}.`,
        };
      }
    }

    if (SUBSEQUENT_REVOCATION_VERB_RE.test(stripped)) {
      const mentionsCandidate =
        stripped.includes(validated.sourceSha) ||
        stripped.includes(validated.expectedArtifactSha256) ||
        stripped.includes(recordId) ||
        /\bALL\b/i.test(stripped);
      if (mentionsCandidate) {
        return {
          ok: false,
          code: 'APPROVAL_REVOKED_BY_SUBSEQUENT_COMMENT',
          error: `PO approval was revoked by subsequent comment ${String(comment.html_url || comment.id)}.`,
        };
      }
    }
  }

  return { ok: true };
}

function parseNextLinkHeader(linkHeader, expectedPrefix) {
  if (typeof linkHeader !== 'string' || !linkHeader) return null;
  for (const part of linkHeader.split(',')) {
    const m = /<([^>]+)>;\s*rel="next"/i.exec(part.trim());
    if (m && m[1].startsWith(expectedPrefix)) {
      return m[1];
    }
  }
  return null;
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

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'minhducweb-release-verifier',
  };

  const { owner, repo, number, fragmentType, recordId } = validated.parsedUrl;
  const apiUrl =
    fragmentType === 'pullrequestreview'
      ? `https://api.github.com/repos/${owner}/${repo}/pulls/${number}/reviews/${recordId}`
      : `https://api.github.com/repos/${owner}/${repo}/issues/comments/${recordId}`;

  const resp = await fetchImpl(apiUrl, { headers });
  if (!resp || !resp.ok) {
    return {
      ok: false,
      code: 'GITHUB_API_ERROR',
      error: `Failed to fetch approval record (${resp?.status ?? 'unknown'}). Ensure GH_TOKEN has read permission on ${owner}/${repo}.`,
    };
  }

  const payload = await resp.json();
  const payloadCheck = verifyApprovalCommentPayload(payload, validated);
  if (!payloadCheck.ok) return payloadCheck;

  const commentsBase = `https://api.github.com/repos/${owner}/${repo}/issues/${number}/comments`;
  let nextUrl = `${commentsBase}?per_page=100`;
  const allComments = [];
  for (let page = 0; page < 10 && nextUrl; page += 1) {
    const cResp = await fetchImpl(nextUrl, { headers });
    if (!cResp || !cResp.ok) {
      return {
        ok: false,
        code: 'GITHUB_API_REVOCATION_CHECK_ERROR',
        error: `Failed to verify subsequent comments for revocation (${cResp?.status ?? 'unknown'}).`,
      };
    }
    const pageRows = await cResp.json();
    if (!Array.isArray(pageRows)) {
      return {
        ok: false,
        code: 'GITHUB_API_REVOCATION_CHECK_ERROR',
        error: 'Malformed comments payload during revocation check.',
      };
    }
    allComments.push(...pageRows);
    const linkHeader = typeof cResp.headers?.get === 'function' ? cResp.headers.get('link') : null;
    nextUrl = parseNextLinkHeader(linkHeader, commentsBase);
  }

  const revocationCheck = checkSubsequentRevocationComments(allComments, payload, validated);
  if (!revocationCheck.ok) return revocationCheck;

  return {
    ...payloadCheck,
    revocationCheckCommentsScanned: allComments.length,
  };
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
