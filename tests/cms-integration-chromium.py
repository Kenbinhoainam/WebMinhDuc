"""Browser smoke for the wiring between the integrated CMS modules."""
import os
import re
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get("S2_BASE_URL", "http://127.0.0.1:4173/WebMinhDuc").rstrip("/")
CHROME = Path(os.environ.get("CHROME_BIN", "/usr/bin/google-chrome"))
BRAND_SUFFIX = " | Minh Đức Vina"
ADMIN_LOCALE_NOTE = "Giao diện ADMIN dùng tiếng Việt. CMS quản lý nội dung website bằng 5 ngôn ngữ."
NOINDEX = re.compile(r"\bnoindex\b")


def expect_admin_locale(page):
    expect(page.locator("html")).to_have_attribute("lang", "vi")
    expect(page).to_have_title(f"Không gian quản trị mẫu{BRAND_SUFFIX}")
    expect(page.locator("meta[name=robots]")).to_have_attribute("content", NOINDEX)
    notice = page.locator(".admin-notice")
    expect(notice).to_have_count(1)
    expect(notice).to_contain_text(ADMIN_LOCALE_NOTE)


def expect_article_metadata(page, title, description, locale):
    expect(page).to_have_title(title)
    expect(page.locator("meta[name='description']")).to_have_attribute("content", description)
    expect(page.locator("meta[name=robots]")).to_have_attribute("content", NOINDEX)
    expect(page.locator("html")).to_have_attribute("lang", locale)


def test_seed_article_metadata(page):
    page.goto(f"{BASE}/news/chon-cong-viec-phu-hop")
    expect_article_metadata(
        page,
        f"Những câu hỏi trước khi nhận việc{BRAND_SUFFIX}",
        "Cẩm nang Minh Đức: những câu hỏi trước khi nhận việc với những gợi ý thực tế cho hành trình việc làm.",
        "vi",
    )


def test_admin_locale_roundtrip(page):
    for locale in ("vi", "en", "ja"):
        prefix = "" if locale == "vi" else f"/{locale}"
        page.goto(f"{BASE}{prefix}/admin-demo")
        expect_admin_locale(page)
        page.locator(".admin-side").get_by_role("link", name="Hồ sơ & Nhu cầu", exact=True).click()
        page.get_by_role("button", name="Xem hồ sơ MD-003").click()
        dialog = page.get_by_role("dialog")
        status = dialog.get_by_label("Trạng thái")
        expect(status).to_have_value("Mới")
        status.select_option("Đang xử lý")
        page.keyboard.press("Escape")
        expect(dialog).to_have_count(0)

        page.get_by_role("link", name="Xem website mẫu", exact=True).click()
        expect(page).to_have_url(re.compile(rf"^{re.escape(BASE + prefix)}/?$"))
        expect(page.locator("html")).to_have_attribute("lang", locale)
        page.go_back()
        expect_admin_locale(page)
        page.get_by_role("button", name="Xem hồ sơ MD-003").click()
        expect(status).to_have_value("Đang xử lý")


def test_admin_to_public(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(f"{BASE}/ja/admin-demo?section=ai&source=MD001&channel=website")

    def nav(name):
        page.locator(".admin-side").get_by_role("link", name=name, exact=True).click()

    def button(name):
        return page.get_by_role("button", name=name, exact=True)

    expect_admin_locale(page)
    expect(page.get_by_role("heading", name="Trợ lý nội dung AI", exact=True)).to_be_visible()
    page.get_by_role("checkbox", name="Mô phỏng lỗi kết nối AI").check()
    button("Tạo bản nháp mô phỏng").click()
    expect(button("Thử lại")).to_be_visible()
    button("Thử lại").click()
    expect(page.get_by_role("tab")).to_have_count(4)
    button("Xem nguồn phiên bản đã dùng").click()
    expect(page.get_by_role("dialog")).to_contain_text("REV-SEED")
    page.keyboard.press("Escape")
    expect(page.get_by_role("dialog")).to_have_count(0)

    social = "Nội dung Facebook dùng cho kiểm thử mẫu."
    page.get_by_role("tab", name="Facebook", exact=True).click()
    page.locator('[name="ai-facebook-text"]').fill(social)
    button("Lưu vào danh sách nháp mạng xã hội").click()
    expect(page.locator(".admin-ai-social-bank")).to_contain_text(social)
    page.get_by_role("tab", name="Website", exact=True).click()
    title = "Hướng dẫn CMS tích hợp dành cho người lao động"
    page.locator('[name="ai-web-title"]').fill(title)
    page.locator('[name="ai-web-meta-title"]').fill(title)
    button("Lưu thành bản nháp CMS & mở Editor").click()

    expect(page.get_by_role("heading", name="Chỉnh sửa bài viết", exact=True)).to_be_visible()
    expect(page.locator('input[name="title"]')).to_have_value(title)
    provenance = page.locator(".ed-cms-provenance")
    expect(provenance).to_contain_text("MD001")
    expect(provenance).to_contain_text("REV-SEED")
    expect(page.get_by_role("link", name="Mở trang xem trước")).to_have_count(0)
    button("Xuất bản mẫu").click()
    page.get_by_role("link", name="Mở trang xem trước").click()
    expect(page.locator("main h1")).to_have_text(title)
    expect(page).to_have_title(f"{title}{BRAND_SUFFIX}")
    expect(page.locator("html")).to_have_attribute("lang", "ja")
    expect(page.locator("meta[name=robots]")).to_have_attribute("content", re.compile(r"\bnoindex\b"))
    page.locator(".header-search").click()
    search = page.get_by_role("dialog")
    search.locator(".site-search input").fill(title)
    expect(search.get_by_role("link").filter(has_text=title)).to_have_count(1)
    page.keyboard.press("Escape")
    expect(search).to_have_count(0)
    page.go_back()
    expect(provenance).to_contain_text("REV-SEED")

    # Publish an explicit brand suffix, then confirm that a later draft stays private.
    explicit_title = f"Hướng dẫn hồ sơ miền Bắc{BRAND_SUFFIX}"
    description = "Mô tả mẫu đã xuất bản để đối chiếu metadata khi lưu bản nháp."
    page.locator(".ed-cms-seo-details summary").click()
    page.locator('[name="seo.title"]').fill(explicit_title)
    page.locator('[name="seo.description"]').fill(description)
    button("Xuất bản mẫu").click()
    page.get_by_role("link", name="Mở trang xem trước").click()
    expect_article_metadata(page, explicit_title, description, "ja")
    expect(page.locator("meta[property='og:title']")).to_have_attribute("content", explicit_title)
    expect(page.locator("meta[name='twitter:title']")).to_have_attribute("content", explicit_title)
    page.go_back()
    expect_admin_locale(page)
    page.locator(".ed-cms-seo-details summary").click()
    page.locator('[name="seo.title"]').fill("Bản nháp tiêu đề SEO chưa xuất bản")
    page.locator('[name="seo.description"]').fill("Mô tả bản nháp chưa xuất bản.")
    button("Lưu bản nháp").click()
    page.get_by_role("link", name="Mở trang xem trước").click()
    expect_article_metadata(page, explicit_title, description, "ja")
    page.go_back()
    expect_admin_locale(page)

    nav("Thư viện Media")
    expect(page.get_by_role("heading", name="Kho ảnh kiểm duyệt sẵn (25 ảnh)")).to_be_visible()
    nav("Việc làm & Tuyển sinh")
    job_links = page.locator('#admin-panel a[href*="edit=MD001"]')
    expect(job_links).to_have_count(1)
    job_links.click()
    expect(page.get_by_role("heading", name="Chỉnh sửa việc làm")).to_be_visible()
    page.get_by_label("Trạng thái tuyển dụng").select_option("closed")
    button("Xuất bản mẫu").click()
    expect(page.get_by_role("status").filter(has_text="Đã xuất bản")).to_be_visible()

    nav("Hồ sơ & Nhu cầu")
    page.get_by_role("button", name="Xem hồ sơ MD-003").click()
    expect(page.get_by_role("dialog")).to_contain_text("MD-003")
    page.keyboard.press("Escape")
    nav("Trợ lý nội dung AI")
    expect(page.locator(".admin-ai-social-bank")).to_contain_text(social)
    button("Khôi phục mẫu").click()
    page.get_by_role("dialog").get_by_role("button", name="Khôi phục mẫu").click()
    expect(page.get_by_role("heading", name="Tổng quan")).to_be_visible()
    nav("Trợ lý nội dung AI")
    expect(page.locator(".admin-ai-social-bank")).not_to_contain_text(social)
    nav("Việc làm & Tuyển sinh")
    expect(page.locator('#admin-panel a[href*="edit=MD001"]')).to_contain_text("Đang tuyển")
    assert not errors, errors


def test_mobile_drawer(page):
    page.goto(f"{BASE}/en/admin-demo")
    expect_admin_locale(page)
    for width, height in ((320, 740), (390, 844)):
        page.set_viewport_size({"width": width, "height": height})
        notice = page.locator(".admin-notice").bounding_box()
        assert notice and notice["height"] <= 120, f"ADMIN notice exceeds 120px at {width}px: {notice}"
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    trigger = page.get_by_role("button", name="Menu quản trị")
    trigger.click()
    drawer = page.get_by_role("dialog", name="Menu quản trị")
    expect(drawer.get_by_role("link")).to_have_count(6)
    drawer.get_by_role("link", name="Thư viện Media").click()
    expect(drawer).to_have_count(0)
    expect(page.get_by_role("heading", name="Thư viện Media", exact=True)).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.get_by_role("link", name="Xem website mẫu", exact=True).click()
    expect(page.locator("html")).to_have_attribute("lang", "en")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        args = {"executable_path": str(CHROME)} if CHROME.is_file() else {}
        browser = playwright.chromium.launch(**args)
        desktop = browser.new_context(viewport={"width": 1440, "height": 900})
        test_admin_to_public(desktop.new_page())
        locale_page = desktop.new_page()
        test_seed_article_metadata(locale_page)
        test_admin_locale_roundtrip(locale_page)
        desktop.close()
        mobile = browser.new_context(
            viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True
        )
        test_mobile_drawer(mobile.new_page())
        mobile.close()
        print(f"PASS CMS integration smoke (Chromium {browser.version})")
        browser.close()
