from pathlib import Path
import json
import subprocess
import sys
import time

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'screenshots'


def main():
    OUTPUT.mkdir(exist_ok=True)
    shots = json.loads((ROOT / 'shots.json').read_text())
    server = subprocess.Popen(['node', 'serve.ts', '--port', '8137'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
    console_errors = []
    page_errors = []
    external_requests = []
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(headless=True)
            page = browser.new_page(viewport={'width': 1280, 'height': 800}, device_scale_factor=1)
            page.on('console', lambda message: console_errors.append(message.text) if message.type == 'error' else None)
            page.on('pageerror', lambda error: page_errors.append(str(error)))
            page.on('request', lambda request: external_requests.append(request.url) if '127.0.0.1:8137' not in request.url else None)
            for shot in shots:
                page.goto(f"http://127.0.0.1:8137/{shot['query']}", wait_until='networkidle')
                page.wait_for_function('window.__shotReady === true', timeout=5000)
                page.screenshot(path=str(OUTPUT / shot['name']), type='jpeg', quality=84)
                print(f"saved {shot['name']}")
            browser.close()
    finally:
        server.terminate()
        server.wait(timeout=5)
    if console_errors or page_errors or external_requests:
        print(json.dumps({'console_errors': console_errors, 'page_errors': page_errors, 'external_requests': external_requests}, indent=2), file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
