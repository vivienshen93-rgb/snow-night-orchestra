"""Browser smoke tests. Install playwright and its Chromium browser first."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    options = {"headless": True, "args": ["--enable-webgl", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]}
    if os.environ.get("BROWSER_EXECUTABLE"):
        options["executable_path"] = os.environ["BROWSER_EXECUTABLE"]
    browser = p.chromium.launch(**options)
    page = browser.new_page(viewport={"width": 1200, "height": 800})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto((Path(__file__).resolve().parent.parent / "index.html").as_uri())
    page.locator('[data-mode="single"]').click()
    page.locator(".card").nth(0).click()
    assert page.locator(".card.on").count() == 0
    page.locator('[data-mode="jingle"]').click()
    page.locator(".card").nth(0).click()
    page.locator(".card").nth(6).click()
    page.wait_for_function("document.querySelectorAll('.card.on').length === 2")
    page.locator(".card").nth(6).click()
    page.wait_for_function("document.querySelectorAll('.card.on').length === 1")
    page.locator("#clear").click()
    page.locator("#section").select_option("4")
    page.locator("#concert").click()
    page.wait_for_function("document.querySelector('#concert').textContent.includes('停止')")
    page.locator("#concert").click()
    page.locator("#info").click()
    assert page.locator("#about").evaluate("(element) => element.open")
    page.locator("#closeInfo").click()
    assert not errors, errors
    browser.close()
