import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { access, mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { prepareRollbackArtifact } from '../scripts/security/prepare-rollback-artifact.mjs';

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

async function run() {
  const workDir = await mkdtemp(join(tmpdir(), 'mdv-rollback-test-'));
  try {
    const srcDir = join(workDir, 'src-baseline');
    const outDir = join(workDir, 'out-dist');
    await mkdir(join(srcDir, 'admin-demo'), { recursive: true });
    await mkdir(join(srcDir, 'src'), { recursive: true });

    const indexHtml = '<!doctype html><html><body>Rollback Baseline</body></html>';
    const expectedIndexSha = createHash('sha256').update(indexHtml).digest('hex');

    await writeFile(join(srcDir, 'index.html'), indexHtml, 'utf8');
    await writeFile(join(srcDir, '404.html'), '<h1>404</h1>', 'utf8');
    await writeFile(join(srcDir, '.nojekyll'), '', 'utf8');
    await writeFile(join(srcDir, 'admin-demo', 'index.html'), '<h1>Admin</h1>', 'utf8');
    // Unlisted files that MUST NOT be copied into rollback artifact
    await writeFile(join(srcDir, 'package.json'), '{"name":"old"}', 'utf8');
    await writeFile(join(srcDir, 'src', 'legacy.ts'), 'export const x = 1;', 'utf8');

    await writeFile(
      join(srcDir, '.pages-output.json'),
      JSON.stringify(['index.html', '404.html', '.nojekyll', 'admin-demo/index.html']),
      'utf8',
    );

    const res = await prepareRollbackArtifact({
      sourceDir: srcDir,
      outDir,
      expectedIndexSha256: expectedIndexSha,
    });

    assert.equal(res.status, 'PASS');
    assert.equal(res.file_count, 4);
    assert.equal(res.index_html_sha256, expectedIndexSha);
    assert.equal(await exists(join(outDir, 'index.html')), true);
    assert.equal(await exists(join(outDir, 'admin-demo', 'index.html')), true);
    assert.equal(await exists(join(outDir, 'package.json')), false, 'Non-manifest files must be excluded');
    assert.equal(await exists(join(outDir, 'src', 'legacy.ts')), false, 'Source directory must be excluded');

    // Digest mismatch fails closed
    await assert.rejects(
      prepareRollbackArtifact({
        sourceDir: srcDir,
        outDir,
        expectedIndexSha256: '0'.repeat(64),
      }),
      /SHA-256 mismatch/,
    );

    // Path traversal in manifest fails closed
    await writeFile(
      join(srcDir, '.pages-output.json'),
      JSON.stringify(['index.html', '404.html', '.nojekyll', 'admin-demo/index.html', '../escape.txt']),
      'utf8',
    );
    await assert.rejects(
      prepareRollbackArtifact({ sourceDir: srcDir, outDir }),
      /Unsafe manifest path/,
    );

    // Missing required file fails closed
    await writeFile(
      join(srcDir, '.pages-output.json'),
      JSON.stringify(['index.html', '404.html', '.nojekyll']),
      'utf8',
    );
    await assert.rejects(
      prepareRollbackArtifact({ sourceDir: srcDir, outDir }),
      /Required GitHub Pages baseline file missing/,
    );

    console.log('PASS prepare-rollback-artifact: manifest allowlist, SHA-256 binding & traversal guards');
  } finally {
    await rm(workDir, { recursive: true, force: true });
  }
}

await run();
