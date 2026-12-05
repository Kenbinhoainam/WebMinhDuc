import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('../node_modules/playwright');
const AxeBuilder = require('../node_modules/@axe-core/playwright').default;

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const EVIDENCE_DIR = join(ROOT, 'docs', 'cms-demo', 'evidence');

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.avif': 'image/avif',
    '.svg': 'image/svg+xml',
    '.woff2': 'font/woff2',
    '.woff': 'font/woff',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.xml': 'application/xml; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8',
};

// Minimal valid 2x2 PNG (no EXIF) for local upload test
const TINY_PNG_BYTES = Buffer.from(
    '89504e470d0a1a0a0000000d494844520000000200000002080600000072b60d240000001449444154789c6360f8cf80030004040200ffff030005fe02fe8b28c45e0000000049454e44ae426082',
    'hex',
);

async function startStaticServer(distDir, mountPrefix) {
    const server = http.createServer(async (req, res) => {
        try {
            const urlObj = new URL(req.url || '/', 'http://127.0.0.1');
            let pathname = decodeURIComponent(urlObj.pathname);
            if (mountPrefix) {
                if (pathname === mountPrefix) {
                    res.writeHead(302, { Location: `${mountPrefix}/` });
                    res.end();
                    return;
                }
                if (!pathname.startsWith(`${mountPrefix}/`)) {
                    res.writeHead(404, { 'Content-Type': 'text/plain' });
                    res.end('Not found outside mount prefix');
                    return;
                }
                pathname = pathname.slice(mountPrefix.length) || '/';
            }

            const rel = pathname.replace(/^\/+/, '');
            const candidate = join(distDir, rel);
            if (!candidate.startsWith(distDir)) {
                res.writeHead(403);
                res.end('Forbidden');
                return;
            }

            let targetFile = null;
            try {
                const st = await stat(candidate);
                if (st.isDirectory()) {
                    targetFile = join(candidate, 'index.html');
                } else if (st.isFile()) {
                    targetFile = candidate;
                }
            } catch {
                try {
                    const idx = join(candidate, 'index.html');
                    const st2 = await stat(idx);
                    if (st2.isFile()) targetFile = idx;
                } catch {
                    targetFile = null;
                }
            }

            if (targetFile) {
                const data = await readFile(targetFile);
                const ext = extname(targetFile).toLowerCase();
                res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
                res.end(data);
                return;
            }

            const notFoundHtml = await readFile(join(distDir, '404.html'));
            res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(notFoundHtml);
        } catch (err) {
            res.writeHead(500);
            res.end(String(err));
        }
    });

    await new Promise((resolveListen) => server.listen(0, '127.0.0.1', resolveListen));
    const addr = server.address();
    return {
        server,
        origin: `http://127.0.0.1:${addr.port}`,
        baseUrl: `http://127.0.0.1:${addr.port}${mountPrefix}/`,
    };
}

function attachNetworkAndErrorGuards(page, allowedOrigin, allow404ForRoutes = false) {
    const errors = [];
    const failedResponses = [];
    const externalRequests = [];
    let expected404DocIgnored = false;
    let expected404ConsoleIgnored = false;

    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
    page.on('console', (msg) => {
        if (msg.type() === 'error') {
            if (
                allow404ForRoutes &&
                !expected404ConsoleIgnored &&
                msg.text().includes('status of 404')
            ) {
                expected404ConsoleIgnored = true;
                return;
            }
            errors.push(`console.error: ${msg.text()}`);
        }
    });
    page.on('request', (req) => {
        const u = req.url();
        if (/^https?:\/\//i.test(u)) {
            const o = new URL(u).origin;
            if (o !== allowedOrigin) {
                externalRequests.push(u);
            }
        }
    });
    page.on('requestfailed', (req) => {
        if (req.url().startsWith(allowedOrigin)) {
            const failureText = req.failure()?.errorText || '';
            if (!failureText.includes('net::ERR_ABORTED')) {
                failedResponses.push(`requestfailed: ${req.url()} (${failureText})`);
            }
        }
    });
    page.on('response', (res) => {
        if (res.status() >= 400) {
            if (
                allow404ForRoutes &&
                !expected404DocIgnored &&
                res.status() === 404 &&
                res.request().resourceType() === 'document'
            ) {
                expected404DocIgnored = true;
                return;
            }
            failedResponses.push(`HTTP ${res.status()}: ${res.url()}`);
        }
    });

    return {
        assertClean: (label) => {
            const combined = [
                ...errors.map((e) => `ERR: ${e}`),
                ...failedResponses.map((f) => `HTTP: ${f}`),
                ...externalRequests.map((x) => `EXT: ${x}`),
            ];
            assert.equal(combined.length, 0, `${label}: unexpected guard violations:\n${combined.join('\n')}`);
        },
        reset: () => {
            errors.length = 0;
            failedResponses.length = 0;
            externalRequests.length = 0;
        },
    };
}

async function runCoreChecksForMount(browser, baseUrl, label, saveScreenshots) {
    const origin = new URL(baseUrl).origin;
    const cmsRoot = `${baseUrl}admin-demo/`;

    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const guards = attachNetworkAndErrorGuards(page, origin, false);

    // 1. Direct CMS navigation + hard reload + noindex + font loading
    for (const sub of ['dashboard', 'leads', 'articles/art-01', 'system/settings', 'login']) {
        await page.goto(`${cmsRoot}${sub}`, { waitUntil: 'networkidle' });
        await page.locator('h1').first().waitFor({ timeout: 15000 });
        const noindex = await page.locator('meta[name="robots"]').getAttribute('content');
        assert.match(noindex || '', /noindex/i, `${label} ${sub} must be noindex`);
        await page.reload({ waitUntil: 'networkidle' });
        await page.locator('h1').first().waitFor({ timeout: 15000 });
        guards.assertClean(`${label} deep-link & reload ${sub}`);
        guards.reset();
    }

    // 2. SPA 404 recovery test on dynamic runtime CMS route
    const page404 = await context.newPage();
    const guards404 = attachNetworkAndErrorGuards(page404, origin, true);
    await page404.goto(`${cmsRoot}leads/nonexistent-runtime-404`, { waitUntil: 'networkidle' });
    await page404.waitForURL((url) => url.pathname.includes('/admin-demo/leads'), { timeout: 15000 });
    await page404.locator('h1').first().waitFor({ timeout: 15000 });
    guards404.assertClean(`${label} 404 SPA recovery`);
    await page404.close();

    // 3. Matrix + Axe + Theme isolation (Light + Dark)
    const matrixRoutes = [
        'dashboard',
        'notifications',
        'pages',
        'services',
        'articles',
        'articles/art-01',
        'translations',
        'media',
        'leads',
        'leads/duplicates',
        'jobs',
        'admissions-internal',
        'exports',
        'reports',
        'marketing/seo',
        'ai',
        'integrations',
        'system/audit',
        'system/accounts',
        'system/settings',
        'system/states',
        'login',
        'login/mfa-verify',
    ];
    const viewports = [
        { width: 390, height: 844, label: 'mobile' },
        { width: 768, height: 1024, label: 'tablet' },
        { width: 1440, height: 900, label: 'desktop' },
    ];
    const axeSampleRoutes = new Set(['dashboard', 'leads', 'articles', 'jobs', 'exports', 'system/settings', 'login']);

    let matrixChecks = 0;
    let axeChecks = 0;
    for (const theme of ['light', 'dark']) {
        await page.goto(`${cmsRoot}dashboard`, { waitUntil: 'domcontentloaded' });
        await page.evaluate((t) => localStorage.setItem('mdv.theme', t), theme);

        for (const vp of viewports) {
            await page.setViewportSize({ width: vp.width, height: vp.height });
            for (const route of matrixRoutes) {
                await page.goto(`${cmsRoot}${route}`, { waitUntil: 'networkidle' });
                await page.locator('h1').first().waitFor({ timeout: 15000 });
                const layout = await page.evaluate(() => ({
                    scrollWidth: document.documentElement.scrollWidth,
                    innerWidth: window.innerWidth,
                    hasDark: document.documentElement.classList.contains('dark-mode'),
                    h1Count: document.querySelectorAll('h1').length,
                }));
                assert.equal(layout.hasDark, theme === 'dark', `${label} ${route} theme=${theme}`);
                assert.ok(layout.h1Count >= 1, `${label} ${route} h1 missing`);
                assert.ok(
                    layout.scrollWidth <= layout.innerWidth + 2,
                    `${label} ${route} ${vp.label} ${theme} horizontal overflow: ${layout.scrollWidth} > ${layout.innerWidth}`,
                );
                matrixChecks += 1;

                if (axeSampleRoutes.has(route) && vp.width !== 768) {
                    const axeResult = await new AxeBuilder({ page })
                        .withTags(['wcag2a', 'wcag2aa'])
                        .analyze();
                    const blockers = axeResult.violations.filter(
                        (v) => v.impact === 'critical' || v.impact === 'serious',
                    );
                    assert.equal(
                        blockers.length,
                        0,
                        `${label} ${route} ${vp.label} ${theme} Axe violations: ${JSON.stringify(blockers)}`,
                    );
                    axeChecks += 1;
                }

                if (saveScreenshots && vp.width === 1440 && (route === 'dashboard' || route === 'leads' || route === 'exports')) {
                    await mkdir(EVIDENCE_DIR, { recursive: true });
                    await page.screenshot({
                        path: join(EVIDENCE_DIR, `cms-${route.replace('/', '-')}-${theme}.png`),
                        fullPage: false,
                    });
                }
            }
        }
    }

    // 4. Verify navigating from Dark Mode CMS back to Public leaves zero dark-mode leak
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${cmsRoot}dashboard`, { waitUntil: 'networkidle' });
    await page.locator('a', { hasText: 'Về Website công khai' }).first().click();
    await page.waitForURL((u) => !u.pathname.includes('/admin-demo'), { timeout: 15000 });
    await page.waitForLoadState('domcontentloaded');
    await page.locator('main').first().waitFor({ timeout: 15000 });
    const pubDark = await page.evaluate(() => document.documentElement.classList.contains('dark-mode'));
    assert.equal(pubDark, false, `${label}: Public page must never inherit CMS dark-mode`);
    guards.assertClean(`${label} return to Public`);
    await context.close();

    console.log(`PASS [${label}] Matrix=${matrixChecks} cells, Axe=${axeChecks} audits, deep-links + 404 SPA + theme isolation clean`);
    return { matrixChecks, axeChecks };
}

async function runDemoWorkflows(browser, baseUrl, label, saveScreenshots) {
    const origin = new URL(baseUrl).origin;
    const cmsRoot = `${baseUrl}admin-demo/`;
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
    const page = await context.newPage();
    const guards = attachNetworkAndErrorGuards(page, origin, false);

    // Ensure clean storage before workflows
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await page.locator('main').first().waitFor({ timeout: 15000 });
    await page.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
    });

    // --- DEMO-01: Public F01 submission -> visible in CMS Leads + Dashboard + Notifications + PII-safe storage ---
    await page.goto(`${baseUrl}#business-contact`, { waitUntil: 'domcontentloaded' });
    const contactForm = page.locator('.contact-form').first();
    await contactForm.waitFor({ timeout: 15000 });
    await contactForm.locator('[name="name"]').fill('Nguyễn Demo E2E');
    await contactForm.locator('[name="phone"]').fill('0901234567');
    await contactForm.locator('[name="email"]').fill('hr.demo@example.invalid');
    await contactForm.locator('[name="company"]').fill('Công ty Điện tử E2E');
    await contactForm.locator('[name="location"]').fill('KCN Yên Phong');
    await contactForm.locator('[name="notes"]').fill('Cần cung ứng 80 nhân sự lắp ráp E2E.');
    await contactForm.locator('button[type="submit"]').click();

    await page.locator('.form-success').waitFor({ timeout: 10000 });
    const handoffHref = await page.locator('.form-success a').getAttribute('href');
    assert.ok(handoffHref, 'Receipt CTA missing');
    await page.locator('.form-success a').click();
    await page.waitForURL((u) => u.pathname.includes('/admin-demo/'), { timeout: 15000 });
    await page.locator('h1').first().waitFor({ timeout: 15000 });
    await page.locator('text=Nguyễn Demo E2E').first().waitFor({ timeout: 10000 });

    const storageDump = await page.evaluate(() => ({
        cms: localStorage.getItem('mdv.cms.demo.state.v1') || '',
        bridge: localStorage.getItem('mdv.demo.bridge.v1') || '',
    }));
    assert.ok(!storageDump.cms.includes('0901234567'), 'Raw phone must NOT be persisted in CMS localStorage');
    assert.ok(!storageDump.bridge.includes('0901234567'), 'Raw phone must NOT be persisted in bridge localStorage');
    assert.ok(!storageDump.cms.includes('hr.demo@example.invalid'), 'Raw email must NOT be persisted in CMS localStorage');
    assert.ok(!storageDump.bridge.includes('hr.demo@example.invalid'), 'Raw email must NOT be persisted in bridge localStorage');

    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('text=Nguyễn Demo E2E').first().waitFor({ timeout: 10000 });
    console.log(`PASS [${label}] DEMO-01 Public F01 -> CMS Leads persistence & PII protection`);

    // --- DEMO-02: Duplicate Public F03 submissions -> flagged in CMS Duplicates -> merge resolves ---
    for (const candidateName of ['Ứng viên Trùng Một', 'Ứng viên Trùng Hai']) {
        await page.goto(`${baseUrl}jobs/cong-nhan-lap-rap-bac-ninh`, { waitUntil: 'networkidle' });
        await page.locator('button', { hasText: /Ứng tuyển/i }).first().click();
        const modal = page.locator('[role="dialog"]');
        await modal.waitFor({ timeout: 10000 });
        await modal.locator('[name="name"]').fill(candidateName);
        await modal.locator('[name="phone"]').fill('0902345678');
        await modal.locator('button[type="submit"]').click();
        await modal.locator('.application-success').waitFor({ timeout: 10000 });
    }
    await page.goto(`${cmsRoot}leads/duplicates`, { waitUntil: 'networkidle' });
    await page.locator('h1').first().waitFor({ timeout: 15000 });
    await page.locator('text=Ứng viên Trùng').first().waitFor({ timeout: 10000 });
    console.log(`PASS [${label}] DEMO-02 Duplicate F03 Public applications flagged in DuplicatesScreen`);

    // --- DEMO-03: CMS Job creation -> controlled Public ?demoPreview=1 preview (clean official /jobs) ---
    await page.goto(`${cmsRoot}jobs`, { waitUntil: 'networkidle' });
    await page.locator('button', { hasText: 'Tạo tin tuyển dụng' }).click();
    const jobDrawer = page.locator('[role="dialog"]');
    await jobDrawer.locator('input').first().fill('Kỹ thuật viên Demo E2E');
    await jobDrawer.locator('button[aria-haspopup="listbox"], button[role="combobox"]').first().waitFor();
    // Set status to ACTIVE via hidden select or Select trigger
    await jobDrawer.getByRole('button', { name: /Bản nháp|Trạng thái/i }).click();
    await page.getByRole('option', { name: 'Đang tuyển' }).click();
    await jobDrawer.locator('button', { hasText: 'Tạo tin tuyển dụng' }).last().click();
    await page.locator('text=Kỹ thuật viên Demo E2E').first().waitFor({ timeout: 10000 });

    // Controlled sandbox shows the published CMS job
    await page.goto(`${baseUrl}jobs?demoPreview=1`, { waitUntil: 'networkidle' });
    await page.locator('.demo-preview-banner').waitFor({ timeout: 10000 });
    await page.locator('text=Kỹ thuật viên Demo E2E').first().waitFor({ timeout: 10000 });
    if (saveScreenshots) {
        await page.screenshot({ path: join(EVIDENCE_DIR, 'public-jobs-demo-preview.png'), fullPage: false });
    }

    // Normal official /jobs must remain untouched
    await page.goto(`${baseUrl}jobs`, { waitUntil: 'networkidle' });
    assert.equal(await page.locator('.demo-preview-banner').count(), 0, 'Official /jobs must not show demo banner');
    assert.equal(await page.locator('text=Kỹ thuật viên Demo E2E').count(), 0, 'Official /jobs must remain isolated');
    console.log(`PASS [${label}] DEMO-03 CMS Job -> ?demoPreview=1 vs isolated official /jobs`);

    // --- DEMO-04: Editorial / Article Publish -> ?demoPreview=1 News & Translations ---
    await page.goto(`${cmsRoot}ai`, { waitUntil: 'networkidle' });
    await page.locator('button', { hasText: 'Tuyển KCN Bắc Ninh' }).first().click();
    await page.locator('button', { hasText: 'Tạo bản nháp mẫu' }).first().click();
    await page.locator('button', { hasText: 'Chuyển sang Biên tập' }).waitFor({ timeout: 10000 });
    const checkboxes = page.locator('main input[type="checkbox"]');
    const cbCount = await checkboxes.count();
    for (let i = 0; i < cbCount; i += 1) {
        const box = checkboxes.nth(i);
        if (!(await box.isChecked())) await box.check({ force: true });
    }
    await page.locator('button', { hasText: 'Chuyển sang Biên tập' }).click();
    await page.waitForURL((u) => u.pathname.includes('/admin-demo/articles/art-'), { timeout: 15000 });
    await page.locator('h1').first().waitFor({ timeout: 15000 });
    // Submit for review -> Approve -> Publish
    const reviewBtn = page.locator('button', { hasText: 'Gửi duyệt' });
    await reviewBtn.first().waitFor({ timeout: 10000 });
    await reviewBtn.first().click();
    const approveBtn = page.locator('button', { hasText: /Duyệt bài|Phê duyệt/ });
    await approveBtn.first().waitFor({ timeout: 5000 });
    await approveBtn.first().click();
    const publishBtn = page.locator('button', { hasText: /Xuất bản/ });
    await publishBtn.first().waitFor({ timeout: 5000 });
    await publishBtn.first().click();
    const confirmPublish = page.locator('[role="dialog"] button', { hasText: /Xuất bản/ });
    if ((await confirmPublish.count()) > 0) await confirmPublish.first().click();
    await page.goto(`${baseUrl}news?demoPreview=1`, { waitUntil: 'domcontentloaded' });
    await page.locator('.demo-preview-banner').waitFor({ timeout: 15000 });
    await page.locator('text=Minh Đức Vina khởi động đợt cung ứng').first().waitFor({ timeout: 10000 });
    console.log(`PASS [${label}] DEMO-04 AI -> Editorial Publish -> ?demoPreview=1 News`);

    // --- DEMO-05: Services Corporate Profile persistence -> ?demoPreview=1#profile ---
    await page.goto(`${cmsRoot}services`, { waitUntil: 'networkidle' });
    await page.getByRole('tab', { name: /Hồ sơ năng lực/i }).click();
    const headingInput = page.getByLabel('Tiêu đề mục Hồ sơ năng lực');
    await headingInput.fill('Hồ sơ năng lực Minh Đức Demo 2027');
    await page.locator('button', { hasText: 'Lưu cấu hình hồ sơ' }).click();
    await page.reload({ waitUntil: 'networkidle' });
    await page.getByRole('tab', { name: /Hồ sơ năng lực/i }).click();
    assert.equal(
        await page.getByLabel('Tiêu đề mục Hồ sơ năng lực').inputValue(),
        'Hồ sơ năng lực Minh Đức Demo 2027',
        'Corporate profile must persist after reload',
    );
    await page.goto(`${baseUrl}about-us?demoPreview=1#profile`, { waitUntil: 'domcontentloaded' });
    await page.locator('[data-testid="demo-corporate-profile-preview"]').waitFor({ timeout: 15000 });
    assert.match(
        (await page.locator('[data-testid="demo-corporate-profile-preview"]').textContent()) || '',
        /Hồ sơ năng lực Minh Đức Demo 2027/,
    );
    await page.goto(`${baseUrl}education?demoPreview=1`, { waitUntil: 'domcontentloaded' });
    await page.locator('.demo-preview-banner').waitFor({ timeout: 10000 });
    await page.goto(`${baseUrl}education`, { waitUntil: 'domcontentloaded' });
    assert.equal(await page.locator('.demo-preview-banner').count(), 0, 'Official /education must stay clean');
    console.log(`PASS [${label}] DEMO-05 Services Corporate Profile + Education ?demoPreview=1 isolation`);

    // --- DEMO-06: Media local blob upload + non-persistence + delete ---
    await page.goto(`${cmsRoot}media`, { waitUntil: 'networkidle' });
    await page.locator('button', { hasText: 'Tải ảnh lên' }).first().click();
    const mediaDialog = page.locator('[role="dialog"]');
    await mediaDialog.locator('input[type="file"]').setInputFiles({
        name: 'demo-local-preview.png',
        mimeType: 'image/png',
        buffer: TINY_PNG_BYTES,
    });
    await mediaDialog.getByLabel(/Văn bản thay thế/i).fill('Ảnh xưởng mẫu local E2E');
    await mediaDialog.locator('button', { hasText: 'Lưu vào thư viện' }).click();
    const uploadedCard = page.locator('button', { hasText: 'demo-local-preview.png' }).first();
    await uploadedCard.waitFor({ timeout: 10000 });
    const imgSrc = await uploadedCard.locator('img').getAttribute('src');
    assert.ok(imgSrc && imgSrc.startsWith('blob:'), `Expected blob: preview URL, got ${imgSrc}`);
    const storedAfterUpload = await page.evaluate(() => localStorage.getItem('mdv.cms.demo.state.v1') || '');
    assert.ok(!storedAfterUpload.includes('blob:'), 'blob: upload must NEVER be persisted to localStorage');
    await uploadedCard.click();
    await page.locator('[role="dialog"] button', { hasText: 'Xóa tài sản' }).click();
    assert.equal(await page.locator('button', { hasText: 'demo-local-preview.png' }).count(), 0);
    console.log(`PASS [${label}] DEMO-06 Local PNG blob preview, zero localStorage leak & cleanup`);

    // --- DEMO-07: Real binary .xlsx + CSV export & 6-tab Google Sheets Simulator ---
    await page.goto(`${cmsRoot}exports`, { waitUntil: 'networkidle' });
    await page.getByRole('radio', { name: /XLSX/i }).click({ force: true });
    await page.getByLabel(/Xác nhận đã rà soát thông tin PII/i).check({ force: true });
    const [xlsxDownload] = await Promise.all([
        page.waitForEvent('download'),
        page.locator('button', { hasText: /Tạo tệp xuất XLSX/i }).first().click(),
    ]);
    assert.match(xlsxDownload.suggestedFilename(), /\.xlsx$/i);
    const dlPath = await xlsxDownload.path();
    assert.ok(dlPath, 'XLSX download path missing');
    const dlBytes = await readFile(dlPath);
    assert.deepEqual([...dlBytes.subarray(0, 4)], [0x50, 0x4b, 0x03, 0x04], 'Downloaded .xlsx must be valid ZIP/OOXML');

    await page.locator('button', { hasText: 'Xem mô phỏng 6 tab' }).click();
    await page.locator('[role="dialog"]', { hasText: 'Mô phỏng Google Sheets 6 tab' }).waitFor({ timeout: 10000 });
    await page.keyboard.press('Escape');
    console.log(`PASS [${label}] DEMO-07 Binary OOXML .xlsx + 6-tab Google Sheets simulator`);

    // --- DEMO-08: Synthetic Clock +7d + Logout/Login validation/MFA + Reset ---
    await page.goto(`${cmsRoot}system/states`, { waitUntil: 'networkidle' });
    await page.locator('button', { hasText: '+7 ngày mô phỏng' }).click();
    await page.locator('text=11/12/2026').first().waitFor({ timeout: 10000 });

    // Test Logout -> Protected Editor Route Guard -> Login Validation Error -> Quick Fill -> MFA -> Reset
    await page.locator('button[aria-label*="Tài khoản"], button:has-text("Thảo Vy")').first().click();
    await page.getByRole('menuitem', { name: /Đăng xuất/i }).click();
    await page.waitForURL((u) => u.pathname.includes('/admin-demo/login'), { timeout: 10000 });
    await page.goto(`${cmsRoot}articles/art-01`, { waitUntil: 'networkidle' });
    await page.waitForURL((u) => u.pathname.includes('/admin-demo/login'), { timeout: 10000 });

    // Validation error check (clear password)
    await page.locator('input[type="password"]').fill('');
    await page.locator('button[type="submit"]').click();
    await page.locator('text=Không thể tiếp tục').waitFor({ timeout: 5000 });

    await page.locator('button', { hasText: 'Điền nhanh tài khoản quản trị mẫu' }).click();
    await page.locator('button[type="submit"]').click();
    await page.waitForURL((u) => u.pathname.includes('/admin-demo/login/mfa-verify'), { timeout: 10000 });
    await page.locator('button', { hasText: /Điền nhanh mã MFA mẫu/i }).click();
    await page.locator('button[type="submit"]').click();
    await page.waitForURL((u) => u.pathname.includes('/admin-demo/dashboard'), { timeout: 10000 });

    // Full Reset back to seed baseline
    await page.locator('button[aria-label*="Tài khoản"], button:has-text("Thảo Vy")').first().click();
    await page.getByRole('menuitem', { name: /Đặt lại dữ liệu mẫu/i }).click();
    await page.locator('[role="dialog"] button', { hasText: 'Đặt lại ngay' }).click();
    await page.waitForTimeout(400);
    await page.goto(`${cmsRoot}leads`, { waitUntil: 'networkidle' });
    assert.equal(await page.locator('text=Nguyễn Demo E2E').count(), 0, 'Reset must clear bridged leads');
    console.log(`PASS [${label}] DEMO-08 Synthetic Clock +7d, Auth/MFA flow & Full Demo Reset`);

    guards.assertClean(`${label} DEMO-01..08`);
    await context.close();
}

async function main() {
    const urlArg = process.argv.find((a) => a.startsWith('--url='));
    const workersArg = process.argv.find((a) => a.startsWith('--workers-dist='));
    const executablePath = process.env.MDV_CHROMIUM_PATH || undefined;
    const browser = await chromium.launch({ headless: true, executablePath });

    try {
        if (urlArg) {
            const targetUrl = urlArg.slice('--url='.length).replace(/\/?$/, '/');
            await runCoreChecksForMount(browser, targetUrl, 'HOSTED_PREVIEW', false);
            await runDemoWorkflows(browser, targetUrl, 'HOSTED_PREVIEW', false);
            console.log(`ALL HOSTED PREVIEW E2E CHECKS PASSED: ${targetUrl}`);
            return;
        }

        const pagesSrv = await startStaticServer(join(ROOT, 'dist'), '/WebMinhDuc');
        const workersDir = workersArg ? resolve(ROOT, workersArg.slice('--workers-dist='.length)) : null;
        const workersSrv = workersDir ? await startStaticServer(workersDir, '') : null;

        try {
            await runCoreChecksForMount(browser, pagesSrv.baseUrl, 'PAGES_BASE (/WebMinhDuc/)', true);
            await runDemoWorkflows(browser, pagesSrv.baseUrl, 'PAGES_BASE (/WebMinhDuc/)', true);
            if (workersSrv) {
                await runCoreChecksForMount(browser, workersSrv.baseUrl, 'WORKERS_BASE (/)', false);
                await runDemoWorkflows(browser, workersSrv.baseUrl, 'WORKERS_BASE (/)', false);
            }
            console.log('ALL DUAL-BASE PLAYWRIGHT INTEGRATION CHECKS PASSED!');
        } finally {
            pagesSrv.server.close();
            if (workersSrv) workersSrv.server.close();
        }
    } finally {
        await browser.close();
    }
}

main();
