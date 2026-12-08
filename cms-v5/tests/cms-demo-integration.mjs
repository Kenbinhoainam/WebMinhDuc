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
const EVIDENCE_DIR = process.env.MDV_EVIDENCE_DIR || join(ROOT, 'docs', 'cms-demo', 'evidence');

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

    // --- DEMO-01: Public F02 Home Contact + Consultation + F05 -> visible in CMS Leads + status transition + PII-safe storage ---
    await page.goto(`${baseUrl}#business-contact`, { waitUntil: 'domcontentloaded' });
    const contactForm = page.locator('.contact-form').first();
    await contactForm.waitFor({ timeout: 15000 });
    await contactForm.locator('[name="name"]').fill('Nguyễn Demo E2E');
    await contactForm.locator('[name="phone"]').fill('0901234567');
    await contactForm.locator('[name="email"]').fill('hr.demo@example.invalid');
    await contactForm.locator('[name="company"]').fill('Công ty Điện tử E2E');
    await contactForm.locator('select[name="service"]').selectOption('labor-supply');
    await contactForm.locator('[name="notes"]').fill('Cần cung ứng 80 nhân sự lắp ráp E2E.');
    await contactForm.locator('button[type="submit"]').click();

    await page.locator('.form-success').waitFor({ timeout: 10000 });
    const handoffHref = await page.locator('.form-success a').getAttribute('href');
    assert.ok(handoffHref, 'Receipt CTA missing');
    await page.locator('.form-success a').click();
    await page.waitForURL((u) => u.pathname.includes('/admin-demo/'), { timeout: 15000 });
    await page.locator('h1').first().waitFor({ timeout: 15000 });
    await page.locator('text=Nguyễn Demo E2E').first().waitFor({ timeout: 10000 });
    await page.locator('text=Công ty Điện tử E2E').first().waitFor({ timeout: 10000 });
    await page.locator('text=Cung ứng nhân lực').first().waitFor({ timeout: 10000 });

    // Submit F02 (/consultation) and F05 (/education?form=F05#dang-ky)
    const futureDate = new Date(Date.now() + 2 * 86400 * 1000).toISOString().slice(0, 10);
    await page.goto(`${baseUrl}consultation`, { waitUntil: 'networkidle' });
    await page.locator('#consultation-date').fill(futureDate);
    await page.locator('input[name="consultation-time"][value="09:00"]').check({ force: true });
    await page.locator('button[type="submit"]', { hasText: 'Tiếp tục' }).click();
    const f02Form = page.locator('.contact-form').first();
    await f02Form.waitFor({ timeout: 10000 });
    await f02Form.locator('[name="name"]').fill('Trần Tư Vấn F02');
    await f02Form.locator('[name="phone"]').fill('0908887766');
    await f02Form.locator('[name="email"]').fill('f02.demo@example.invalid');
    await f02Form.locator('[name="message"]').fill('Đặt lịch tư vấn tuyển dụng KCN E2E.');
    await f02Form.locator('button[type="submit"]').click();
    await page.locator('.consultation-success').waitFor({ timeout: 10000 });

    await page.goto(`${baseUrl}education?form=F05#dang-ky`, { waitUntil: 'networkidle' });
    await page.locator('button', { hasText: 'Tư vấn tuyển sinh' }).first().click();
    await page.locator('h3', { hasText: 'Đăng ký tư vấn tuyển sinh' }).waitFor({ timeout: 10000 });
    const eduForm = page.locator('form').filter({ hasText: 'Đăng ký tư vấn tuyển sinh' }).first();
    await eduForm.locator('[name="name"]').fill('Học viên Tư Vấn F05');
    await eduForm.locator('[name="phone"]').fill('0903456789');
    await eduForm.locator('button[type="submit"]').click();
    await page.locator('.education-success').waitFor({ timeout: 10000 });

    await page.goto(`${cmsRoot}leads`, { waitUntil: 'networkidle' });
    await page.locator('text=Trần Tư Vấn F02').first().waitFor({ timeout: 10000 });
    await page.locator('text=Học viên Tư Vấn F05').first().waitFor({ timeout: 10000 });

    // Open F01 lead drawer, transition lifecycle state & save note
    await page.locator('tr', { hasText: 'Nguyễn Demo E2E' }).first().click();
    const leadDrawer = page.locator('[role="dialog"]').first();
    await leadDrawer.waitFor({ timeout: 10000 });
    await leadDrawer.getByRole('button', { name: /Trạng thái tiếp theo/i }).click();
    await page.getByRole('option').nth(1).click();
    await leadDrawer.getByLabel(/Ghi chú xử lý/i).fill('Đã trao đổi nhu cầu tuyển dụng sơ bộ E2E.');
    await leadDrawer.locator('button', { hasText: 'Lưu cập nhật' }).click();
    await page.locator('text=Đã trao đổi nhu cầu tuyển dụng sơ bộ E2E.').first().waitFor({ timeout: 10000 });
    await page.keyboard.press('Escape');

    const storageDump = await page.evaluate(() => ({
        cms: localStorage.getItem('mdv.cms.demo.state.v1') || '',
        bridge: localStorage.getItem('mdv.demo.bridge.v1') || '',
    }));
    for (const pii of ['0901234567', '0908887766', '0903456789', 'hr.demo@example.invalid', 'f02.demo@example.invalid']) {
        assert.ok(!storageDump.cms.includes(pii), `Raw PII (${pii}) must NOT be persisted in CMS localStorage`);
        assert.ok(!storageDump.bridge.includes(pii), `Raw PII (${pii}) must NOT be persisted in bridge localStorage`);
    }

    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('text=Nguyễn Demo E2E').first().waitFor({ timeout: 10000 });
    console.log(`PASS [${label}] DEMO-01 Public F01/F02/F05 -> CMS Leads transitions & PII protection`);

    // --- DEMO-02 (FINAL-03): 3-record Duplicate F03 -> erase 1 (no bridge resurrection) -> 2 remain held -> Keep Separate ---
    for (const candidateName of ['Ứng viên Trùng Một', 'Ứng viên Trùng Hai', 'Ứng viên Trùng Ba']) {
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
    const groupThreeBtn = page.locator('button', { hasText: '3 hồ sơ' }).first();
    await groupThreeBtn.waitFor({ timeout: 10000 });
    await groupThreeBtn.click();
    await page.locator('text=Ứng viên Trùng').first().waitFor({ timeout: 10000 });

    // Erase 1 of the 3 records and verify non-resurrection across reload
    await page.goto(`${cmsRoot}leads`, { waitUntil: 'networkidle' });
    await page.getByLabel('Tìm kiếm hồ sơ').fill('Ứng viên Trùng Ba');
    await page.waitForFunction(() => new URL(location.href).searchParams.get('q') === 'Ứng viên Trùng Ba', null, { timeout: 5000 });
    const rowThree = page.locator('tr', { hasText: 'Ứng viên Trùng Ba' }).first();
    await rowThree.waitFor({ timeout: 10000 });
    await rowThree.click();
    const eraseDrawer = page.locator('[role="dialog"]').first();
    await eraseDrawer.waitFor({ timeout: 10000 });
    const drawerText = (await eraseDrawer.textContent()) || '';
    const refMatch = /MDV-F03-[A-Z0-9-]+/.exec(drawerText);
    assert.ok(refMatch, `Expected MDV-F03 reference code in drawer, got: ${drawerText.slice(0, 160)}`);
    const erasedRef = refMatch[0];
    await eraseDrawer.locator('button', { hasText: 'Ẩn danh hóa dữ liệu…' }).click();
    const eraseModal = page.locator('[role="alertdialog"], [role="dialog"]').filter({ hasText: 'Xác nhận ẩn danh hóa' }).first();
    await eraseModal.waitFor({ timeout: 10000 });
    await eraseModal.getByLabel(new RegExp(erasedRef)).fill(erasedRef);
    await eraseModal.getByLabel(/Lý do ẩn danh hóa/i).fill('Kiểm thử xóa FINAL-03');
    await eraseModal.locator('button', { hasText: 'Xác nhận ẩn danh hóa' }).click();
    await page.locator('text=[ĐÃ XÓA]').first().waitFor({ timeout: 10000 });

    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('[role="dialog"]').locator('text=[ĐÃ XÓA]').first().waitFor({ timeout: 10000 });
    await page.keyboard.press('Escape');
    await page.getByLabel('Tìm kiếm hồ sơ').fill(erasedRef);
    await page.waitForFunction(
        (code) => new URL(location.href).searchParams.get('q') === code,
        erasedRef,
        { timeout: 5000 },
    );
    assert.equal(await page.locator('tr', { hasText: erasedRef }).count(), 0, 'Erased lead must stay hidden from active Leads inbox after reload');
    assert.equal(await page.locator('text=Ứng viên Trùng Ba').count(), 0, 'Erased candidate name must NOT resurrect after reload');

    // Return to DuplicatesScreen: remaining 2 active records MUST remain on hold until resolved
    await page.goto(`${cmsRoot}leads/duplicates`, { waitUntil: 'networkidle' });
    const groupTwoRemaining = page.locator('button').filter({ hasText: '2 hồ sơ' }).filter({ hasText: '678' }).first();
    await groupTwoRemaining.waitFor({ timeout: 10000 });
    await groupTwoRemaining.click();
    await page.locator('button', { hasText: 'Giữ tách biệt & gỡ giữ xuất' }).click();
    await page.locator('[role="dialog"] button', { hasText: 'Xác nhận giữ tách biệt' }).click();
    await page.locator('text=Đã xác nhận giữ tách biệt & gỡ giữ xuất dữ liệu').waitFor({ timeout: 10000 });
    console.log(`PASS [${label}] DEMO-02 (FINAL-03) 3-record F03 -> erase 1 (no resurrection) -> 2 remain held -> resolved`);

    // --- DEMO-03: CMS Job & Admissions creation -> controlled Public ?demoPreview=1 preview (clean official routes) ---
    await page.goto(`${cmsRoot}jobs`, { waitUntil: 'networkidle' });
    await page.locator('button', { hasText: 'Tạo tin tuyển dụng' }).click();
    const jobDrawer = page.locator('[role="dialog"]');
    await jobDrawer.locator('input').first().fill('Kỹ thuật viên Demo E2E');
    await jobDrawer.locator('button[aria-haspopup="listbox"], button[role="combobox"]').first().waitFor();
    await jobDrawer.getByRole('button', { name: /Bản nháp|Trạng thái/i }).click();
    await page.getByRole('option', { name: 'Đang tuyển' }).click();
    await jobDrawer.locator('button', { hasText: 'Tạo tin tuyển dụng' }).last().click();
    await page.locator('text=Kỹ thuật viên Demo E2E').first().waitFor({ timeout: 10000 });

    await page.goto(`${baseUrl}jobs?demoPreview=1`, { waitUntil: 'networkidle' });
    await page.locator('.demo-preview-banner').waitFor({ timeout: 10000 });
    await page.locator('text=Kỹ thuật viên Demo E2E').first().waitFor({ timeout: 10000 });
    if (saveScreenshots) {
        await page.screenshot({ path: join(EVIDENCE_DIR, 'public-jobs-demo-preview.png'), fullPage: false });
    }

    await page.goto(`${baseUrl}jobs`, { waitUntil: 'networkidle' });
    assert.equal(await page.locator('.demo-preview-banner').count(), 0, 'Official /jobs must not show demo banner');
    assert.equal(await page.locator('text=Kỹ thuật viên Demo E2E').count(), 0, 'Official /jobs must remain isolated');

    await page.goto(`${cmsRoot}admissions-internal`, { waitUntil: 'networkidle' });
    await page.locator('button', { hasText: 'Tạo chương trình' }).first().click();
    const admDrawer = page.locator('[role="dialog"]').first();
    await admDrawer.waitFor({ timeout: 10000 });
    await admDrawer.getByLabel(/Tên chương trình đào tạo/i).fill('Cao đẳng Tự động hóa E2E');
    await admDrawer.getByLabel(/Trường \/ Đơn vị liên kết/i).fill('Cao đẳng Công nghiệp Bắc Ninh');
    await admDrawer.locator('button', { hasText: 'Tạo chương trình' }).last().click();
    await page.locator('text=Cao đẳng Tự động hóa E2E').first().waitFor({ timeout: 10000 });
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('text=Cao đẳng Tự động hóa E2E').first().waitFor({ timeout: 10000 });

    await page.goto(`${baseUrl}education?demoPreview=1`, { waitUntil: 'networkidle' });
    await page.locator('.demo-preview-banner').waitFor({ timeout: 10000 });
    await page.locator('text=Cao đẳng Tự động hóa E2E').first().waitFor({ timeout: 10000 });
    await page.goto(`${baseUrl}education`, { waitUntil: 'networkidle' });
    assert.equal(await page.locator('.demo-preview-banner').count(), 0, 'Official /education must stay clean');
    assert.equal(await page.locator('text=Cao đẳng Tự động hóa E2E').count(), 0, 'Official /education must remain isolated');
    console.log(`PASS [${label}] DEMO-03 CMS Jobs + Admissions -> ?demoPreview=1 vs isolated official routes`);

    // --- DEMO-04 (FINAL-01): AI -> Editorial Publish -> Snapshot isolation & Approved-only Translations ---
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

    // Edit art-03 draft WITHOUT re-publishing: live preview snapshot & approved EN must hold; STALE zh must fall back
    const art03Slug = 'ke-hoach-tuyen-dung-quy-1-2027-khu-cong-nghiep-mien-bac';
    await page.goto(`${cmsRoot}articles/art-03`, { waitUntil: 'networkidle' });
    await page.locator('textarea[aria-label="Tiêu đề bài viết"]').fill('Tiêu đề bản nháp chưa xuất bản E2E');
    await page.locator('button[aria-label="Thêm tùy chọn quy trình biên tập"]').click();
    await page.getByRole('menuitem', { name: 'Lưu nháp' }).click();
    await page.locator('text=/Đã lưu/i').first().waitFor({ timeout: 5000 });

    // Edit & approve EN translation for unpublished Draft B -> must NOT overwrite Published Revision A's EN preview!
    await page.goto(`${cmsRoot}translations`, { waitUntil: 'networkidle' });
    await page.locator('button[aria-label="Mở bản dịch EN của ART-2026-03"]').click();
    await page.locator('text=Bản nháp tiếng Việt (B) chưa xuất bản').waitFor({ timeout: 10000 });
    await page.getByLabel('Tiêu đề (EN)').fill('Draft B Unreleased EN Title E2E');
    await page.locator('button', { hasText: 'Phê duyệt bản dịch' }).first().click();
    await page.locator('text=/Đã phê duyệt bản dịch/i').first().waitFor({ timeout: 5000 });

    await page.goto(`${baseUrl}news?demoPreview=1`, { waitUntil: 'networkidle' });
    await page.locator(`.ed-archive a[href*="${art03Slug}"]`).first().click();
    await page.locator('h1', { hasText: 'Xu hướng nhu cầu nhân lực kỹ thuật tại các khu công nghiệp miền Bắc quý I/2027' }).waitFor({ timeout: 10000 });
    assert.equal(await page.locator('text=Tiêu đề bản nháp chưa xuất bản E2E').count(), 0, 'Unpublished draft title must NOT leak to live snapshot preview');

    await page.goto(`${baseUrl}en/news?demoPreview=1`, { waitUntil: 'networkidle' });
    await page.locator(`.ed-archive a[href*="${art03Slug}"]`).first().click();
    await page.locator('h1', { hasText: 'Q1/2027 Technical Workforce Demand Outlook in Northern Industrial Parks' }).waitFor({ timeout: 10000 });
    assert.equal(await page.locator('text=Draft B Unreleased EN Title E2E').count(), 0, 'Draft B EN translation must NOT leak onto Published Revision A EN preview');

    await page.goto(`${baseUrl}zh/news?demoPreview=1`, { waitUntil: 'networkidle' });
    await page.locator(`.ed-archive a[href*="${art03Slug}"]`).first().click();
    await page.locator('[data-cms-fallback="true"]').waitFor({ timeout: 10000 });
    assert.equal(await page.locator('text=2027年第一季度越南北部工业园技术用工需求趋势').count(), 0, 'STALE zh translation must fall back rather than rendering stale text');
    console.log(`PASS [${label}] DEMO-04 (FINAL-01) Snapshot isolation & approved-only translations`);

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
    console.log(`PASS [${label}] DEMO-05 Services Corporate Profile -> ?demoPreview=1#profile`);

    // --- DEMO-06: Media spoofed upload rejection + local blob upload + non-persistence + delete ---
    await page.goto(`${cmsRoot}media`, { waitUntil: 'networkidle' });
    await page.locator('button', { hasText: 'Tải ảnh lên' }).first().click();
    const mediaDialog = page.locator('[role="dialog"]');
    await mediaDialog.locator('input[type="file"]').setInputFiles({
        name: 'spoof.png',
        mimeType: 'image/png',
        buffer: Buffer.from('<svg onload=alert(1)>'),
    });
    await mediaDialog.locator('text=Chữ ký nhị phân tệp không khớp định dạng ảnh hợp lệ').waitFor({ timeout: 10000 });
    await mediaDialog.locator('button[aria-label="Xóa spoof.png"]').click();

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
    console.log(`PASS [${label}] DEMO-06 Magic-byte rejection, local PNG blob preview, zero localStorage leak & cleanup`);

    // --- DEMO-07: Real binary .xlsx + CSV export & 6-tab Google Sheets Workbook download ---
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
    assert.deepEqual([...dlBytes.subarray(0, 4)], [0x50, 0x4b, 0x03, 0x04], 'Downloaded .xlsx must start with ZIP local header');
    assert.ok(dlBytes.includes(Buffer.from([0x50, 0x4b, 0x05, 0x06])), 'Downloaded .xlsx must include ZIP EOCD signature');

    await page.getByRole('radio', { name: /CSV/i }).click({ force: true });
    const [csvDownload] = await Promise.all([
        page.waitForEvent('download'),
        page.locator('button', { hasText: /Tạo tệp xuất CSV/i }).first().click(),
    ]);
    assert.match(csvDownload.suggestedFilename(), /\.csv$/i);
    const csvPath = await csvDownload.path();
    const csvBytes = await readFile(csvPath);
    assert.deepEqual([...csvBytes.subarray(0, 3)], [0xef, 0xbb, 0xbf], 'Downloaded .csv must include UTF-8 BOM');

    await page.locator('button', { hasText: 'Xem mô phỏng 6 tab' }).click();
    const sheetsDialog = page.locator('[role="dialog"]', { hasText: 'Mô phỏng Google Sheets 6 tab' });
    await sheetsDialog.waitFor({ timeout: 10000 });
    await page.keyboard.press('Escape');
    const [sixTabDownload] = await Promise.all([
        page.waitForEvent('download'),
        page.locator('button', { hasText: 'Tải workbook 6 tab (.xlsx)' }).first().click(),
    ]);
    assert.match(sixTabDownload.suggestedFilename(), /\.xlsx$/i);
    const sixPath = await sixTabDownload.path();
    const sixBytes = await readFile(sixPath);
    assert.deepEqual([...sixBytes.subarray(0, 4)], [0x50, 0x4b, 0x03, 0x04]);
    assert.ok(sixBytes.includes(Buffer.from([0x50, 0x4b, 0x05, 0x06])));
    for (let sIdx = 1; sIdx <= 6; sIdx += 1) {
        assert.ok(sixBytes.includes(`xl/worksheets/sheet${sIdx}.xml`), `6-tab workbook missing sheet${sIdx}.xml`);
    }
    console.log(`PASS [${label}] DEMO-07 Binary OOXML 1-sheet + CSV BOM + 6-tab .xlsx workbook`);

    // --- DEMO-08 (FINAL-05): System theme, Clock +7d, Auth Logout/MFA/Login, 2-tab sync & Full Reset ---
    await page.goto(`${cmsRoot}system/states`, { waitUntil: 'networkidle' });
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.evaluate(() => localStorage.setItem('mdv.theme', 'system'));
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(
        await page.evaluate(() => document.documentElement.classList.contains('dark-mode')),
        true,
        'System dark preference must activate dark-mode',
    );
    await page.emulateMedia({ colorScheme: 'light' });
    await page.waitForFunction(() => !document.documentElement.classList.contains('dark-mode'), null, { timeout: 5000 });
    await page.evaluate(() => localStorage.setItem('mdv.theme', 'light'));
    await page.reload({ waitUntil: 'networkidle' });

    await page.locator('button', { hasText: '+7 ngày mô phỏng' }).click();
    await page.locator('text=11/12/2026').first().waitFor({ timeout: 10000 });

    await page.locator('button[aria-label*="Tài khoản"], button:has-text("Thảo Vy")').first().click();
    await page.getByRole('menuitem', { name: /Đăng xuất/i }).click();
    await page.waitForURL((u) => u.pathname.includes('/admin-demo/login'), { timeout: 10000 });
    await page.goto(`${cmsRoot}articles/art-01`, { waitUntil: 'networkidle' });
    await page.waitForURL((u) => u.pathname.includes('/admin-demo/login'), { timeout: 10000 });

    await page.locator('input[type="password"]').fill('');
    await page.locator('button[type="submit"]').click();
    await page.locator('text=Không thể tiếp tục').waitFor({ timeout: 5000 });

    await page.locator('button', { hasText: 'Điền nhanh tài khoản quản trị mẫu' }).click();
    await page.locator('button[type="submit"]').click();
    await page.waitForURL((u) => u.pathname.includes('/admin-demo/login/mfa-verify'), { timeout: 10000 });
    await page.locator('button', { hasText: /Điền nhanh mã MFA mẫu/i }).click();
    await page.locator('button[type="submit"]').click();
    await page.waitForURL((u) => u.pathname.includes('/admin-demo/dashboard'), { timeout: 10000 });

    // Open second tab at /leads BEFORE Reset to verify live cross-tab storage reset sync
    const page2 = await context.newPage();
    await page2.goto(`${cmsRoot}leads`, { waitUntil: 'networkidle' });
    await page2.locator('text=Nguyễn Demo E2E').first().waitFor({ timeout: 10000 });

    await page.locator('button[aria-label*="Tài khoản"], button:has-text("Thảo Vy")').first().click();
    await page.getByRole('menuitem', { name: /Đặt lại dữ liệu mẫu/i }).click();
    await page.locator('[role="dialog"] button', { hasText: 'Đặt lại ngay' }).click();
    await page.waitForTimeout(400);
    await page.goto(`${cmsRoot}leads`, { waitUntil: 'networkidle' });
    assert.equal(await page.locator('text=Nguyễn Demo E2E').count(), 0, 'Reset must clear bridged leads');
    await page2.waitForFunction(() => !document.body.innerText.includes('Nguyễn Demo E2E'), null, { timeout: 10000 });
    await page2.reload({ waitUntil: 'networkidle' });
    assert.equal(await page2.locator('text=Nguyễn Demo E2E').count(), 0, 'Second tab must not resurrect reset state after reload');
    await page2.close();
    console.log(`PASS [${label}] DEMO-08 (FINAL-05) System theme, 2-tab sync, Clock +7d, Auth/MFA & Reset`);

    // --- DEMO-09 (FINAL-04 & Public Non-Regression): Home, Partners & 3 cleared leaders on /about-us ---
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await page.locator('main h1, main video, main img').first().waitFor({ timeout: 15000 });

    await page.goto(`${baseUrl}partners`, { waitUntil: 'domcontentloaded' });
    await page.locator('.pub-partners-grid .pub-partner-tile').first().waitFor({ timeout: 15000 });
    const tileCount = await page.locator('.pub-partners-grid .pub-partner-tile').count();
    assert.equal(tileCount, 12, `Expected 12 official partner tiles on /partners, got ${tileCount}`);
    for (const partnerFragment of ['Foxconn', 'Goertek', 'Jinko', 'Pegatron']) {
        assert.ok((await page.locator(`.pub-partners-grid [title*="${partnerFragment}"]`).count()) > 0, `Preserved partner missing on /partners: ${partnerFragment}`);
    }
    for (const partnerText of ['Jeil-Tech Vina', 'CTTV']) {
        assert.ok((await page.locator(`.pub-partners-grid :text("${partnerText}")`).count()) > 0, `Preserved partner text missing on /partners: ${partnerText}`);
    }
    const brokenPartnerImgs = await page.locator('main img').evaluateAll((imgs) => imgs.filter((img) => !img.complete || img.naturalWidth === 0).length);
    assert.equal(brokenPartnerImgs, 0, `Broken images on /partners: ${brokenPartnerImgs}`);
    const partnerImgs = page.locator('main img');
    const pCount = await partnerImgs.count();
    for (let i = 0; i < pCount; i += 1) {
        await partnerImgs.nth(i).scrollIntoViewIfNeeded();
    }
    await page.waitForFunction(
        () => [...document.querySelectorAll('main img')].every((img) => img.complete),
        null,
        { timeout: 10000 },
    );
    const partnerImgsBroken = await page.evaluate(() =>
        [...document.querySelectorAll('main img')].filter((img) => !img.complete || img.naturalWidth === 0).map((img) => img.getAttribute('src')),
    );
    assert.equal(partnerImgsBroken.length, 0, `Broken partner images: ${JSON.stringify(partnerImgsBroken)}`);

    await page.goto(`${baseUrl}about-us`, { waitUntil: 'domcontentloaded' });
    await page.locator('.leader-card').first().waitFor({ timeout: 15000 });
    assert.equal(await page.locator('.leader-card').count(), 3, '/about-us must display exactly 3 cleared leaders');
    const aboutHtml = await page.content();
    assert.ok(!aboutHtml.includes('leader-hoang-van-truong'), 'Unauthorized portrait reference must NOT exist on /about-us');
    assert.ok(!aboutHtml.includes('Hoàng Văn Trưởng'), 'Unauthorized 4th leader entry must NOT exist on /about-us');
    const leaderImgs = page.locator('.leader-card img');
    const lCount = await leaderImgs.count();
    for (let i = 0; i < lCount; i += 1) {
        await leaderImgs.nth(i).scrollIntoViewIfNeeded();
    }
    await page.waitForFunction(
        () => [...document.querySelectorAll('.leader-card img')].every((img) => img.complete),
        null,
        { timeout: 10000 },
    );
    const leaderImgsBroken = await page.evaluate(() =>
        [...document.querySelectorAll('.leader-card img')].filter((img) => !img.complete || img.naturalWidth === 0).map((img) => img.getAttribute('src')),
    );
    assert.equal(leaderImgsBroken.length, 0, `Broken leader images: ${JSON.stringify(leaderImgsBroken)}`);
    console.log(`PASS [${label}] DEMO-09 (FINAL-04) Public non-regression: 5 partners + 3 cleared leaders`);

    // --- DEMO-10 (CMS-PII-V2): Zero raw PII in storage, role simulation, vault reveal/remask, public fail-closed, FULL_SYNTHETIC export & audit ---
    const piiStoredBefore = await page.evaluate(() => localStorage.getItem('mdv.cms.demo.state.v1') || '');
    assert.ok(!piiStoredBefore.includes('900 000'), 'localStorage must not persist raw synthetic +84 900 000 phones');
    assert.ok(!piiStoredBefore.includes('0900000001'), 'localStorage must not persist raw synthetic local phones');
    assert.ok(!piiStoredBefore.includes('minhquan.demo@viet-han-precision.example'), 'localStorage must not persist raw synthetic emails');

    await page.goto(`${cmsRoot}leads`, { waitUntil: 'networkidle' });
    await page.locator('tr', { hasText: 'MDV-F01-7K4M2P' }).first().click();
    const synthDrawer = page.locator('[role="dialog"]').first();
    await synthDrawer.waitFor({ timeout: 10000 });
    await synthDrawer.locator('text=Dữ liệu tổng hợp (Demo)').first().waitFor({ timeout: 10000 });
    if (saveScreenshots) {
        await mkdir(EVIDENCE_DIR, { recursive: true });
        await page.screenshot({ path: join(EVIDENCE_DIR, `wave-b-${label.toLowerCase().replace(/[^a-z0-9]/g, '_')}-drawer-masked.png`) });
    }

    await synthDrawer.locator('button', { hasText: 'Hiện SĐT' }).click();
    await synthDrawer.locator('text=+84 900 000 001').first().waitFor({ timeout: 10000 });
    await synthDrawer.locator('button', { hasText: 'Hiện email' }).click();
    await synthDrawer.locator('text=minhquan.demo@viet-han-precision.example').first().waitFor({ timeout: 10000 });
    await synthDrawer.locator('button', { hasText: 'Sao chép SĐT' }).click();
    if (saveScreenshots) {
        await page.screenshot({ path: join(EVIDENCE_DIR, `wave-b-${label.toLowerCase().replace(/[^a-z0-9]/g, '_')}-drawer-revealed.png`) });
    }

    // Navigating to next lead auto-remasks immediately
    await page.keyboard.press('ArrowDown');
    await page.waitForFunction(
        () => !document.querySelector('[role="dialog"]')?.textContent?.includes('+84 900 000'),
        null,
        { timeout: 10000 },
    );
    await page.keyboard.press('Escape');

    // Switch Simulated Role -> VIEWER and verify PII_VIEW denial
    await page.getByRole('button', { name: /Vai trò mô phỏng PII/i }).click();
    await page.getByRole('option', { name: /Viewer/i }).click();
    await page.locator('tr', { hasText: 'MDV-F01-7K4M2P' }).first().click();
    await synthDrawer.waitFor({ timeout: 10000 });
    await synthDrawer.locator('button', { hasText: 'Hiện SĐT' }).click();
    await synthDrawer.locator('text=/PII_VIEW/').first().waitFor({ timeout: 10000 });
    assert.equal(await synthDrawer.locator('text=+84 900 000').count(), 0, 'VIEWER must NOT see unmasked synthetic phone');
    await page.keyboard.press('Escape');

    // Verify VIEWER also hits PII_AUDIT_VIEW gate on /system/audit
    await page.goto(`${cmsRoot}system/audit`, { waitUntil: 'networkidle' });
    await page.locator('text=/không có quyền PII_AUDIT_VIEW/i').first().waitFor({ timeout: 10000 });
    assert.equal(await page.locator('table').count(), 0, 'VIEWER must NOT see audit table rows');
    await page.goto(`${cmsRoot}leads`, { waitUntil: 'networkidle' });

    // Restore SUPER_ADMIN
    await page.getByRole('button', { name: /Vai trò mô phỏng PII/i }).click();
    await page.getByRole('option', { name: /Super Admin/i }).click();

    // Submit public F02 form and confirm fail-closed MASKED_ONLY provenance message
    const futureDatePii = await page.evaluate(() => {
        const d = new Date(Date.now() + 3 * 86400_000);
        return d.toISOString().slice(0, 10);
    });
    await page.goto(`${baseUrl}consultation`, { waitUntil: 'networkidle' });
    await page.locator('#consultation-date').fill(futureDatePii);
    await page.locator('input[name="consultation-time"][value="09:00"]').check({ force: true });
    await page.locator('button[type="submit"]', { hasText: 'Tiếp tục' }).click();
    const pubF02 = page.locator('.contact-form').first();
    await pubF02.waitFor({ timeout: 10000 });
    await pubF02.locator('[name="name"]').fill('Trần PII Công Khai');
    await pubF02.locator('[name="phone"]').fill('0907778889');
    await pubF02.locator('[name="email"]').fill('public.masked@enterprise.invalid');
    await pubF02.locator('[name="message"]').fill('Kiểm thử DEMO-10 bảo vệ PII công khai.');
    await pubF02.locator('button[type="submit"]').click();
    await page.locator('.consultation-success').waitFor({ timeout: 10000 });

    await page.goto(`${cmsRoot}leads`, { waitUntil: 'networkidle' });
    await page.locator('tr', { hasText: 'Trần PII Công Khai' }).first().click();
    const pubDrawer = page.locator('[role="dialog"]').first();
    await pubDrawer.waitFor({ timeout: 10000 });
    await pubDrawer.locator('text=Dữ liệu gốc không được lưu trong môi trường demo.').first().waitFor({ timeout: 10000 });
    await pubDrawer.locator('text=••• ••• 889').first().waitFor({ timeout: 10000 });
    if (saveScreenshots) {
        await page.screenshot({ path: join(EVIDENCE_DIR, `wave-b-${label.toLowerCase().replace(/[^a-z0-9]/g, '_')}-drawer-public-masked.png`) });
    }
    await page.keyboard.press('Escape');

    // ExportsScreen: STAFF denied FULL_SYNTHETIC; SUPER_ADMIN exports mixed CSV (synthetic leading 0 preserved + public stays masked)
    await page.goto(`${cmsRoot}exports`, { waitUntil: 'networkidle' });
    await page.locator('label p', { hasText: 'FULL_SYNTHETIC' }).click();
    assert.equal(
        await page.getByRole('radio', { name: /Tổng hợp đầy đủ/i }).isChecked(),
        true,
        'FULL_SYNTHETIC radio must become checked',
    );
    await page.getByRole('button', { name: /Vai trò mô phỏng/i }).click();
    await page.getByRole('option', { name: /Staff/i }).click();
    await page.locator('button', { hasText: /Tạo tệp xuất CSV/i }).first().click();
    await page.locator('[role="alert"]', { hasText: /PII_EXPORT/i }).first().waitFor({ timeout: 10000 });

    await page.getByRole('button', { name: /Vai trò mô phỏng/i }).click();
    await page.getByRole('option', { name: /Super Admin/i }).click();
    await page.locator('label p', { hasText: 'CSV (UTF-8 BOM)' }).click();
    const [fullCsvDownload] = await Promise.all([
        page.waitForEvent('download'),
        page.locator('button', { hasText: /Tạo tệp xuất CSV/i }).first().click(),
    ]);
    const fullCsvText = await readFile(await fullCsvDownload.path(), 'utf8');
    assert.ok(fullCsvText.includes('09000000'), 'FULL_SYNTHETIC export must preserve leading zero synthetic phones');
    assert.ok(fullCsvText.includes('+84 ••• ••• 889'), 'Mixed export must keep public submission masked');
    assert.ok(!fullCsvText.includes('0907778889'), 'Raw public phone must never appear in export');
    await page.locator('button', { hasText: 'Ghi nhận đồng bộ mô phỏng' }).click();
    await page.locator('text=Đã ghi nhận phiên đồng bộ').first().waitFor({ timeout: 10000 });
    if (saveScreenshots) {
        await page.screenshot({ path: join(EVIDENCE_DIR, `wave-b-${label.toLowerCase().replace(/[^a-z0-9]/g, '_')}-exports.png`), fullPage: true });
    }

    // System Audit: PII_* events present with zero raw PII leaked
    await page.goto(`${cmsRoot}system/audit`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /Lọc theo loại sự kiện/i }).click();
    await page.getByRole('option', { name: /PII_\*/i }).click();
    await page.locator('text=PII_EXPORT_FULL').first().waitFor({ timeout: 10000 });
    await page.locator('text=PII_ACCESS_DENIED').first().waitFor({ timeout: 10000 });
    const auditBody = (await page.locator('main').textContent()) || '';
    assert.ok(!auditBody.includes('0907778889'), 'Audit view must never display raw public phone');
    assert.ok(!auditBody.includes('0900000001'), 'Audit view must never display raw synthetic phone');
    assert.ok(!auditBody.includes('minhquan.demo@viet-han-precision.example'), 'Audit view must never display raw synthetic email');
    if (saveScreenshots) {
        await page.screenshot({ path: join(EVIDENCE_DIR, `wave-b-${label.toLowerCase().replace(/[^a-z0-9]/g, '_')}-audit.png`), fullPage: true });
    }
    console.log(`PASS [${label}] DEMO-10 (CMS-PII-V2) Zero-PII storage, RBAC reveal/remask, fail-closed public message, mixed export & PII audit`);

    // --- DEMO-11 (CMS-CONTENT-V2): History Timeline P0 & HomePage P2 Draft/Published Isolation + Restore ---
    await page.goto(`${cmsRoot}pages/about-milestones`, { waitUntil: 'networkidle' });
    await page.locator('[data-testid="history-timeline-editor"]').waitFor({ timeout: 10000 });
    await page.locator('button', { hasText: 'Thêm mốc lịch sử' }).click();
    const addedCard = page.locator('[data-testid="milestone-card-4"]');
    await addedCard.waitFor({ timeout: 10000 });
    await addedCard.getByLabel('Năm / Nhãn đĩa tròn').fill('2027');
    await addedCard.getByLabel('Nhãn giai đoạn (VI)').fill('Hệ sinh thái số 2027');
    await addedCard.locator('button', { hasText: 'Lên' }).click();
    await page.locator('[data-testid="milestone-card-3"]', { hasText: 'Hệ sinh thái số 2027' }).waitFor({ timeout: 10000 });
    await page.locator('[data-testid="history-timeline-editor"] button', { hasText: 'Lưu nháp' }).first().click();
    await page.locator('text=Đã lưu bản nháp Lịch sử hình thành').first().waitFor({ timeout: 10000 });
    if (saveScreenshots) {
        await page.screenshot({ path: join(EVIDENCE_DIR, 'wave-c-cms-history-editor.png'), fullPage: false });
    }

    // Default public /about-us must NOT expose draft/published CMS preview overrides
    await page.goto(`${baseUrl}about-us#history`, { waitUntil: 'networkidle' });
    assert.equal(await page.locator('.demo-preview-banner').count(), 0, 'Default /about-us must not show demo banner');
    assert.equal(
        await page.locator('button[role="tab"]', { hasText: 'Hệ sinh thái số 2027' }).count(),
        0,
        'Default /about-us must stay isolated from CMS draft edits',
    );

    // Draft preview (?demoPreview=1&previewDraft=1) MUST show unpublished draft milestone
    await page.goto(`${baseUrl}about-us?demoPreview=1&previewDraft=1#history`, { waitUntil: 'networkidle' });
    await page.locator('.demo-preview-banner').waitFor({ timeout: 10000 });
    await page.locator('button[role="tab"]', { hasText: 'Hệ sinh thái số 2027' }).waitFor({ timeout: 10000 });
    if (saveScreenshots) {
        await page.screenshot({ path: join(EVIDENCE_DIR, 'wave-c-draft-preview-history.png'), fullPage: false });
    }

    // Published preview (?demoPreview=1 without previewDraft=1) MUST NOT show unpublished draft milestone
    await page.goto(`${baseUrl}about-us?demoPreview=1#history`, { waitUntil: 'networkidle' });
    await page.locator('.demo-preview-banner').waitFor({ timeout: 10000 });
    assert.equal(
        await page.locator('button[role="tab"]', { hasText: 'Hệ sinh thái số 2027' }).count(),
        0,
        'Unpublished History draft must NOT leak into published preview',
    );

    // Publish in CMS and verify on published preview + reorder position
    await page.goto(`${cmsRoot}pages/about-milestones`, { waitUntil: 'networkidle' });
    await page.locator('[data-testid="history-timeline-editor"] button', { hasText: 'Xuất bản xem trước' }).first().click();
    await page.locator('text=Đã xuất bản Lịch sử hình thành').first().waitFor({ timeout: 10000 });
    await page.goto(`${baseUrl}about-us?demoPreview=1#history`, { waitUntil: 'networkidle' });
    await page.locator('.demo-preview-banner').waitFor({ timeout: 10000 });
    const publishedTabBtn = page.locator('button[role="tab"]', { hasText: 'Hệ sinh thái số 2027' });
    await publishedTabBtn.waitFor({ timeout: 10000 });
    await publishedTabBtn.click();
    const tabLabels = await page.locator('#history button[role="tab"]').allTextContents();
    const addedIdx = tabLabels.findIndex((txt) => txt.includes('Hệ sinh thái số 2027'));
    const lastDefaultIdx = tabLabels.findIndex((txt) => txt.includes('Hệ sinh thái nhân lực'));
    assert.ok(addedIdx >= 0 && lastDefaultIdx > addedIdx, 'Reordered milestone must appear before Hiện tại node');
    if (saveScreenshots) {
        await page.screenshot({ path: join(EVIDENCE_DIR, 'wave-c-published-history.png'), fullPage: false });
    }

    // Restore v1 baseline revision into draft and publish restore
    await page.goto(`${cmsRoot}pages/about-milestones`, { waitUntil: 'networkidle' });
    await page.locator('[data-testid="history-timeline-editor"] button', { hasText: 'Khôi phục vào nháp' }).last().click();
    await page.locator('text=/Đã khôi phục v1 vào bản nháp/').first().waitFor({ timeout: 10000 });
    await page.locator('[data-testid="history-timeline-editor"] button', { hasText: 'Xuất bản xem trước' }).first().click();
    await page.locator('text=Đã xuất bản Lịch sử hình thành').first().waitFor({ timeout: 10000 });
    await page.goto(`${baseUrl}about-us?demoPreview=1#history`, { waitUntil: 'networkidle' });
    await page.locator('.demo-preview-banner').waitFor({ timeout: 10000 });
    assert.equal(
        await page.locator('button[role="tab"]', { hasText: 'Hệ sinh thái số 2027' }).count(),
        0,
        'Restoring v1 revision and publishing must remove added milestone from preview',
    );

    // HomePage P2 Hero edit -> published ?demoPreview=1 vs clean default home
    await page.goto(`${cmsRoot}pages/home`, { waitUntil: 'networkidle' });
    await page.locator('[data-testid="structured-editor-homePage"]').waitFor({ timeout: 10000 });
    await page.getByLabel('Tiêu đề chính Hero (VI)').fill('Minh Đức Vina — Đối tác nhân lực chuẩn hóa 2027');
    await page.locator('[data-testid="structured-editor-homePage"] button', { hasText: 'Xuất bản xem trước' }).first().click();
    await page.locator('text=Đã xuất bản xem trước: Trang chủ').first().waitFor({ timeout: 10000 });
    await page.goto(`${baseUrl}?demoPreview=1`, { waitUntil: 'networkidle' });
    await page.locator('.demo-preview-banner').waitFor({ timeout: 10000 });
    await page.locator('h1.pub-hero-title', { hasText: 'Minh Đức Vina — Đối tác nhân lực chuẩn hóa 2027' }).waitFor({ timeout: 10000 });
    if (saveScreenshots) {
        await page.screenshot({ path: join(EVIDENCE_DIR, 'wave-c-home-preview.png'), fullPage: false });
    }
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    assert.equal(await page.locator('.demo-preview-banner').count(), 0, 'Default Home must not show demo banner');
    assert.equal(
        await page.locator('h1.pub-hero-title', { hasText: 'Đối tác nhân lực chuẩn hóa 2027' }).count(),
        0,
        'Default Home must stay clean from structured CMS preview overrides',
    );
    console.log(`PASS [${label}] DEMO-11 (CMS-CONTENT-V2) History Timeline & HomePage structured editing, draft/published isolation & restore`);

    guards.assertClean(`${label} DEMO-01..11`);
    await context.close();
}

async function main() {
    const urlArg = process.argv.find((a) => a.startsWith('--url='));
    const workersArg = process.argv.find((a) => a.startsWith('--workers-dist='));
    const saveScreenshots = !process.argv.includes('--no-screenshots');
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
            await runCoreChecksForMount(browser, pagesSrv.baseUrl, 'PAGES_BASE (/WebMinhDuc/)', saveScreenshots);
            await runDemoWorkflows(browser, pagesSrv.baseUrl, 'PAGES_BASE (/WebMinhDuc/)', saveScreenshots);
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
