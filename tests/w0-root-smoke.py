"""Verify prerendered root routes and candidate uploads against the exact CI build."""
import hashlib
import json
import os
import sys
from collections import Counter
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from time import monotonic
from urllib.error import HTTPError
from urllib.parse import quote, urlsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree

from playwright.sync_api import Error as PlaywrightError, expect, sync_playwright


def check_sitemap(dist, origin):
    locations = ElementTree.parse(dist / "sitemap.xml").findall(".//{*}loc")
    assert locations, "empty sitemap"
    for location in locations:
        url = urlsplit(location.text)
        assert f"{url.scheme}://{url.netloc}" == origin, location.text
        assert not url.path.startswith("/WebMinhDuc"), location.text
        assert (dist / url.path.strip("/") / "index.html").is_file(), location.text
    print(f"{len(locations)} root-mounted sitemap entries checked", flush=True)


def check_route(page, base, origin, locale, route):
    prefix = "" if locale == "vi" else "/" + locale
    path = prefix + route
    response = page.goto(base + path + "/", wait_until="domcontentloaded")
    assert response and response.status == 200 and urlsplit(page.url).netloc == urlsplit(base).netloc, path
    expect(page.locator("h1").first).to_be_attached()
    canonical = page.locator('link[rel="canonical"]').get_attribute("href")
    assert "noindex" in page.locator('meta[name="robots"]').get_attribute("content")
    lang = "vi" if route == "/admin-demo" else ("zh-Hans" if locale == "zh" else locale)
    expect(page.locator("html")).to_have_attribute("lang", lang)
    if route == "/admin-demo":
        reset = page.get_by_role("button", name="Khôi phục mẫu", exact=True)
        expect(reset).to_be_visible()
        # Locale bootstrap can finish after SSR controls appear.
        page.wait_for_function("""() => {
          const reset = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Khôi phục mẫu');
          if (!document.querySelector('[role="dialog"]')) reset?.click();
          return Boolean(document.querySelector('[role="dialog"]'));
        }""")
        page.keyboard.press("Escape")
        expect(page.get_by_role("dialog")).to_have_count(0)
    else:
        # SSR cannot read the browser's saved-jobs store; this change exercises the client.
        page.wait_for_function("""() => /2/.test(document.querySelector('.header-saved')?.getAttribute('aria-label') || '')""")
    assert canonical and canonical.rstrip("/") == (origin + path).rstrip("/"), (path, canonical)
    print(f"PASS {page.viewport_size['width']} {locale} {route or '/'}", flush=True)


def check_in_browser(base, origin):
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        for width, height in [(390, 844), (1440, 900)]:
            context = browser.new_context(viewport={"width": width, "height": height})
            context.set_default_timeout(10000)
            context.add_init_script("""localStorage.setItem('minhduc.saved-jobs.v1', '["MD001","MD003"]')""")
            validated_assets = set()
            for locale in ["vi", "en", "zh", "ko", "ja"]:
                for route in ["", "/services", "/jobs", "/admin-demo"]:
                    # Each navigation gets its own tab: replacing a document can legitimately
                    # cancel its outstanding module preloads.
                    page = context.new_page()
                    errors = []
                    pending = set()
                    page.on("pageerror", lambda exc: errors.append(str(exc)))
                    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" and
                            ("hydration" in msg.text.lower() or "react" in msg.text.lower()) else None)

                    def check_response(response):
                        kind = response.request.resource_type
                        if kind not in ("script", "stylesheet"):
                            return
                        mime = response.headers.get("content-type", "")
                        if response.status == 304 and response.url in validated_assets:
                            return
                        correct_type = "javascript" in mime if kind == "script" else "text/css" in mime
                        if 200 <= response.status < 300 and correct_type and "/WebMinhDuc/" not in response.url:
                            validated_assets.add(response.url)
                        else:
                            errors.append(f"{response.status} {mime} {response.url}")

                    def request_failed(request):
                        if request.resource_type in ("script", "stylesheet"):
                            errors.append(f"{request.failure} {request.url}")
                        pending.discard(request)

                    page.on("request", lambda req: pending.add(req)
                            if req.resource_type in ("script", "stylesheet") else None)
                    page.on("requestfinished", lambda req: pending.discard(req))
                    page.on("requestfailed", request_failed)
                    page.on("response", check_response)
                    check_route(page, base, origin, locale, route)
                    page.wait_for_load_state("load")
                    deadline = monotonic() + 15
                    while pending and monotonic() < deadline:
                        page.wait_for_timeout(100)
                    assert not pending, [req.url for req in pending]
                    assert not errors, errors
                    page.close()
            context.close()
        browser.close()


def sha256_file(path):
    with path.open("rb") as file:
        return hashlib.file_digest(file, "sha256").hexdigest()


def direct_root_probe(base):
    request = Request(base + "/", headers={"Accept-Encoding": "identity"})
    try:
        try:
            response = urlopen(request, timeout=30)
        except HTTPError as error:
            response = error
        with response:
            return {
                "status": response.status,
                "same_origin": urlsplit(response.url).netloc == urlsplit(base).netloc,
                "mime": response.headers.get("content-type"),
                "encoding": response.headers.get("content-encoding"),
                "sha256": hashlib.sha256(response.read()).hexdigest(),
            }
    except OSError as error:
        return {"error": type(error).__name__}


def public_files(dist):
    files = {}
    skipped = []
    for path in sorted(dist.rglob("*")):
        if path.is_file():
            name = path.relative_to(dist).as_posix()
            # Vite's private manifest and Cloudflare control files are not served assets.
            if name.startswith(".vite/") or name in {"_headers", "_redirects", ".assetsignore"}:
                skipped.append(name)
            else:
                files[name] = sha256_file(path)
    return files, skipped


def route_for(name):
    if name == "index.html" or name.endswith("/index.html"):
        return "/" + name[:-len("index.html")]
    return "/" + name


def check_uploaded_content(base, manifest, evidence):
    direct = direct_root_probe(base)
    print(f"{base}: direct HTTP root {direct}", flush=True)
    missing = "/__w0_missing_route__/"
    routes = [quote(route_for(name), safe="/") for name in manifest] + [missing]
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        page = browser.new_page(service_workers="block", java_script_enabled=False)
        root = page.goto(base + "/", wait_until="domcontentloaded")
        assert root and urlsplit(page.url).netloc == urlsplit(base).netloc, "Preview root redirected"
        allowed = [
            "cf-deployment-id", "cf-preview-deployment-id", "cf-worker-version",
            "cf-worker-version-id", "cf-version-id", "cf-preview-url", "cf-deployment-url",
            "x-deployment-id", "x-worker-version", "x-workers-version-id", "x-robots-tag",
        ]
        headers = {name: value for name in allowed if (value := root.header_value(name))}
        results = []
        # Verify the decoded bytes Chromium receives over HTTPS, with a bounded batch size.
        for start in range(0, len(routes), 6):
            results.extend(page.evaluate("""async paths => Promise.all(paths.map(async path => {
              try {
                const response = await fetch(path, {cache: 'no-store', signal: AbortSignal.timeout(30000)});
                if (new URL(response.url).origin !== location.origin) return {error: 'Cross-origin redirect'};
                const digest = await crypto.subtle.digest('SHA-256', await response.arrayBuffer());
                const sha256 = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
                return {status: response.status, sha256};
              } catch (error) {
                return {error: error.name};
              }
            }))""", routes[start:start + 6]))
        navigation = page.goto(base + missing, wait_until="domcontentloaded")
        assert navigation and urlsplit(page.url).netloc == urlsplit(base).netloc, "Missing route redirected off Preview"
        missing_navigation = {
            "status": navigation.status,
            "sha256": hashlib.sha256(navigation.body()).hexdigest(),
            "mime": navigation.header_value("content-type"),
        }
        browser.close()

    unknown_route = results.pop()
    observed = {}
    for (name, digest), result in zip(manifest.items(), results, strict=True):
        status = result.get("status")
        right_status = status == 200 or (name == "404.html" and status == 404)
        observed[name] = {**result, "match": right_status and result.get("sha256") == digest}
    mismatch = [name for name, entry in observed.items() if not entry["match"]]
    print(f"Provider response metadata: {headers}", flush=True)
    report = {"origin": base, "files": observed, "mismatches": mismatch, "provider_headers": headers,
              "unknown_route_fetch": unknown_route, "unknown_route_navigation": missing_navigation,
              "direct_http_root": direct}
    report["custom_404_match"] = (missing_navigation["status"] == 404
                                  and missing_navigation["sha256"] == manifest["404.html"])
    (evidence / (urlsplit(base).hostname + ".json")).write_text(json.dumps(report, indent=2))
    statuses = Counter(entry.get("status", entry.get("error", "unknown")) for entry in observed.values())
    print(f"{base}: Chromium HTTP results {dict(statuses)}; root {observed['index.html']}", flush=True)
    print(f"{base}: unknown route fetch {unknown_route}; navigation {missing_navigation}; "
          f"expected 404 SHA-256 {manifest['404.html']}", flush=True)
    print(f"{base}: {len(manifest) - len(mismatch)}/{len(manifest)} public files byte-identical; "
          f"custom 404 match={report['custom_404_match']}", flush=True)
    assert not mismatch, mismatch[:25]
    assert report["custom_404_match"], missing_navigation


def main():
    dist, evidence = (Path(arg).resolve(strict=True) for arg in sys.argv[1:])
    canonical = os.environ["EXPECTED_ORIGIN"].rstrip("/")
    check_sitemap(dist, canonical)
    manifest, skipped = public_files(dist)
    encoded = (json.dumps(manifest, sort_keys=True, separators=(",", ":")) + "\n").encode()
    (evidence / "public-assets.json").write_bytes(encoded)
    print(f"{len(manifest)} public assets, manifest SHA-256: {hashlib.sha256(encoded).hexdigest()}")
    print(f"Excluded tool metadata: {skipped}")
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=dist)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            check_in_browser(f"http://127.0.0.1:{server.server_port}", canonical)
        finally:
            server.shutdown()

    targets = os.environ["HOSTED_TARGETS"].split()
    if not targets:
        print("Hosted checks pending a successful provider deployment.")
    failures = []
    for base in targets:
        host = urlsplit(base)
        assert host.scheme == "https" and host.hostname.endswith(".keybinhoainam.workers.dev"), base
        try:
            check_uploaded_content(base, manifest, evidence)
        except (AssertionError, OSError, PlaywrightError) as error:
            failures.append(f"{base}: content check {error!r}")
        try:
            check_in_browser(base, canonical)
        except (AssertionError, PlaywrightError) as error:
            failures.append(f"{base}: browser check {error!r}")
    if failures:
        raise SystemExit("\n".join(failures))


if __name__ == "__main__":
    main()
