"""Check the built root-mounted artifact independently from the Pages harness."""
import os
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit
from xml.etree import ElementTree

from playwright.sync_api import expect, sync_playwright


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
    assert response and response.status == 200, path
    expect(page.locator("h1").first).to_be_attached()
    canonical = page.locator('link[rel="canonical"]').get_attribute("href")
    assert canonical.rstrip("/") == (origin + path).rstrip("/"), (path, canonical)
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
    print(f"PASS {page.viewport_size['width']} {locale} {route or '/'}", flush=True)


def main():
    dist = Path(sys.argv[1]).resolve(strict=True)
    origin = os.environ["MINHDUC_PREVIEW_ORIGIN"].rstrip("/")
    check_sitemap(dist, origin)
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=dist)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        base = f"http://127.0.0.1:{server.server_port}"
        try:
            with sync_playwright() as playwright:
                browser = playwright.chromium.launch()
                for width, height in [(390, 844), (1440, 900)]:
                    context = browser.new_context(viewport={"width": width, "height": height})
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
                            check_route(page, base, origin, locale, route)
                            assert not errors, errors
                    context.close()
                browser.close()
        finally:
            server.shutdown()


if __name__ == "__main__":
    main()
