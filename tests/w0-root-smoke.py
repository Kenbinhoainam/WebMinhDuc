"""Check the built root-mounted artifact independently from the Pages harness."""
import os
import re
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit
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
    if base.startswith("https://"):
        print(f"HTTP {response.status} {page.viewport_size['width']} {locale} {route or '/'}", flush=True)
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
    if base.startswith("https://"):
        parsed = urlsplit(canonical)
        kind = "version" if parsed.netloc == urlsplit(base).netloc else (
            "github-pages" if parsed.netloc == "kenbinhoainam.github.io" else "separate-origin"
        )
        print(f"METADATA {locale} {route or '/'} canonical={kind}", flush=True)
        assert parsed.scheme == "https" and kind != "github-pages", "Preview canonical uses Pages or non-HTTPS origin"
        assert parsed.path.rstrip("/") == path.rstrip("/"), "unexpected canonical path"
    else:
        assert canonical.rstrip("/") == (origin + path).rstrip("/"), "unexpected CI canonical"
    print(f"PASS {page.viewport_size['width']} {locale} {route or '/'}", flush=True)


def check_in_browser(base, origin, observed=False):
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        failures = []
        for width, height in [(390, 844), (1440, 900)]:
            context = browser.new_context(viewport={"width": width, "height": height})
            context.set_default_timeout(8000)
            context.add_init_script("""localStorage.setItem('minhduc.saved-jobs.v1', '["MD001","MD003"]')""")
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" and
                    ("hydration" in msg.text.lower() or "react" in msg.text.lower()) else None)

            def asset_response(response):
                resource = response.request.resource_type
                if resource in ("script", "stylesheet") and response.url.startswith(base + "/"):
                    mime = response.headers.get("content-type", "")
                    if response.status >= 400 or "/WebMinhDuc/" in response.url or not (
                        "javascript" in mime if resource == "script" else "text/css" in mime
                    ):
                        errors.append(f"{response.status} {mime} {response.url}")

            page.on("response", asset_response)
            for locale in ["vi", "en", "zh", "ko", "ja"]:
                for route in ["", "/services", "/jobs", "/admin-demo"]:
                    if not observed:
                        check_route(page, base, origin, locale, route)
                        assert not errors, errors
                        continue
                    try:
                        check_route(page, base, origin, locale, route)
                        assert not errors, "browser or asset errors"
                    except (AssertionError, PlaywrightError) as error:
                        # Keep the R4 target and content out of public job logs.
                        detail = type(error).__name__
                        if error.args and error.args[0] in (
                            "Preview canonical uses Pages or non-HTTPS origin",
                            "unexpected canonical path",
                            "browser or asset errors",
                        ):
                            detail = error.args[0]
                        failures.append((width, locale, route or "/", detail))
                        print(f"FAIL {failures[-1]}", flush=True)
                    finally:
                        errors.clear()
            context.close()
        browser.close()
        if failures:
            raise SystemExit(f'{len(failures)} hosted checks failed; inspect the per-route results above')


def main():
    if sys.argv[1] == "--observed-worker":
        audit = Path(sys.argv[2]).read_text(encoding="utf-8")
        targets = set(re.findall(r"https://64a3562e-webminhduc\.[a-z0-9-]+\.workers\.dev(?=/)", audit))
        if len(targets) != 1:
            raise SystemExit("Expected one Worker origin matching the version in the pinned Cloudflare check")
        origin = targets.pop()
        check_in_browser(origin, origin, observed=True)
        return

    dist = Path(sys.argv[1]).resolve(strict=True)
    origin = os.environ["MINHDUC_PREVIEW_ORIGIN"].rstrip("/")
    check_sitemap(dist, origin)
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=dist)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            check_in_browser(f"http://127.0.0.1:{server.server_port}", origin)
        finally:
            server.shutdown()


if __name__ == "__main__":
    main()
