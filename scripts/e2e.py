#!/usr/bin/env python3
"""Local Playwright verification for the World Travel app.

Run:  python3 scripts/e2e.py
Requires the production server on http://127.0.0.1:3100
"""
import json
import os
import sys
from playwright.sync_api import sync_playwright

BASE = os.environ.get("WT_BASE", "http://127.0.0.1:3100")
OUT = "/workspace/downloads/world-travel-live"
os.makedirs(OUT, exist_ok=True)

LANGS = ["ko", "en", "ja", "zh", "es", "fr", "de", "pt", "vi", "th", "id", "ru"]
LANG_NAME = {
    "ko": "한국어", "en": "English", "ja": "日本語", "zh": "中文", "es": "Español",
    "fr": "Français", "de": "Deutsch", "pt": "Português", "vi": "Tiếng Việt",
    "th": "ไทย", "id": "Bahasa Indonesia", "ru": "Русский",
}

AUDIT = r"""
() => {
  const issues = [];
  const app = document.querySelector('.app');
  if (!app) return [{t:'no-app'}];
  const W = app.getBoundingClientRect().width;
  const skip = (el) => el.closest('.chips,.deststrip,.filterbar,.scroll,.sheetbody,.timeline');
  const seen = new Set();
  const add = (t, el, extra) => {
    const r = el.getBoundingClientRect();
    const key = t + '|' + Math.round(r.top) + '|' + Math.round(r.left) + '|' + (el.textContent||'').trim().slice(0,20);
    if (seen.has(key)) return;
    seen.add(key);
    issues.push({t, tag: el.tagName.toLowerCase() + (typeof el.className==='string' && el.className ? '.'+el.className.split(' ').slice(0,2).join('.') : ''), txt:(el.textContent||'').trim().slice(0,32), v: extra});
  };
  document.querySelectorAll('.app *').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none') return;
    const hscroll = el.closest('.chips,.deststrip,.filterbar');
    if (!hscroll && r.right > W + 1) add('right', el, Math.round(r.right - W));
    if (!hscroll && r.left < -1) add('left', el, Math.round(-r.left));
    if (el.childElementCount === 0 && el.textContent && el.textContent.trim()) {
      const clippedX = (cs.overflowX === 'hidden' || cs.textOverflow === 'ellipsis') && el.scrollWidth > el.clientWidth + 1 && !skip(el);
      if (clippedX) add('clipX', el, el.scrollWidth - el.clientWidth);
      const clippedY = cs.overflowY === 'hidden' && el.scrollHeight > el.clientHeight + 1 && cs.whiteSpace !== 'nowrap' && !skip(el);
      if (clippedY && cs.maxHeight !== 'none') add('clipY', el, el.scrollHeight - el.clientHeight);
    }
  });
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) {
    issues.push({t: 'page-x', v: document.documentElement.scrollWidth - document.documentElement.clientWidth});
  }
  return issues;
}
"""


def main():
    report = {"langs": {}, "interactions": {}, "console": [], "pageerrors": [], "fails": []}
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--no-sandbox"])
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale="ko-KR")

        def attach(page):
            page.on("console", lambda m: report["console"].append({"type": m.type, "text": m.text[:300]}) if m.type in ("error", "warning") else None)
            page.on("pageerror", lambda e: report["pageerrors"].append(str(e)[:300]))
            page.on("response", lambda r: report["fails"].append((r.status, r.url)) if r.status >= 400 else None)

        for lang in LANGS:
            page = ctx.new_page()
            attach(page)
            page.add_init_script(f"try{{localStorage.setItem('wt_lang_v1','{lang}');localStorage.setItem('wt_dest_v1','gangneung');localStorage.setItem('wt_pi_v1','{{}}');localStorage.setItem('wt_checks_v1','{{}}');}}catch(e){{}}")
            page.goto(BASE, wait_until="networkidle")
            page.wait_for_timeout(450)
            res = {"issues": {}}

            def snap(name):
                page.wait_for_timeout(220)
                page.screenshot(path=f"{OUT}/{lang}-{name}.png")
                issues = page.evaluate(AUDIT)
                if issues:
                    res["issues"][name] = issues

            snap("01-home")
            page.click(".tab:nth-child(2)")
            snap("02-transit")
            page.click(".filterbar .chip:nth-child(2)")
            snap("03-transit-bus")
            page.click(".tab:nth-child(3)")
            snap("04-drive")
            page.click(".tab:nth-child(4)")
            snap("05-stay")
            page.click(".tab:nth-child(1)")
            page.wait_for_timeout(200)
            page.click(".prepcard")
            snap("06-prep")
            page.click(".sheethead .x")
            page.wait_for_timeout(200)
            page.click(".dcard")
            snap("07-dest")
            page.click(".sheethead .x")
            page.wait_for_timeout(200)
            page.click(".piband")
            snap("08-pi")
            page.click(".sheethead .x")
            page.wait_for_timeout(150)
            page.click(".langpill")
            snap("09-lang")
            page.close()
            report["langs"][lang] = res

        # interactions (Korean) in a fresh context
        ictx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale="ko-KR")
        page = ictx.new_page()
        attach(page)
        page.goto(BASE, wait_until="networkidle")
        page.wait_for_timeout(400)
        inter = report["interactions"]

        # language switch through UI
        page.click(".langpill")
        page.get_by_role("button", name="English").click()
        page.wait_for_timeout(350)
        inter["lang_switch_header"] = page.inner_text(".brand b")
        inter["lang_switch_tab"] = page.inner_text(".tab.on span")
        inter["html_lang"] = page.get_attribute("html", "lang")

        # back to Korean
        page.click(".langpill")
        page.get_by_role("button", name="한국어").click()
        page.wait_for_timeout(300)

        # destination picker
        page.locator(".searchrows .searchrow").nth(1).click()
        page.wait_for_timeout(250)
        page.locator(".destrow", has_text="도쿄").first.click()
        page.wait_for_timeout(300)
        inter["dest_after_pick"] = page.inner_text(".searchrows .searchrow:nth-child(3) .sval")

        # transit filter + google link
        page.click(".tab:nth-child(2)")
        page.wait_for_timeout(250)
        inter["transit_routes_all"] = page.locator(".routecard").count()
        page.click(".filterbar .chip:nth-child(2)")
        page.wait_for_timeout(200)
        inter["transit_routes_bus"] = page.locator(".routecard").count()
        inter["google_transit_href"] = page.locator(".googlebtn").get_attribute("href")

        # drive nav links
        page.click(".tab:nth-child(3)")
        page.wait_for_timeout(250)
        inter["drive_nav_tiles"] = page.locator(".navgrid .navtile").count()
        inter["drive_nav_disabled"] = page.locator(".navgrid .navtile.disabled").count()
        inter["drive_nav_links"] = page.locator(".navgrid a").count()
        inter["drive_uber_href"] = page.locator(".navgrid a", has_text="Uber").first.get_attribute("href")

        # stays links
        page.click(".tab:nth-child(4)")
        page.wait_for_timeout(250)
        inter["stay_cards"] = page.locator(".staycard").count()
        inter["food_cards"] = page.locator(".foodcard").count()
        inter["ota_href"] = page.locator(".staycard .ota").first.get_attribute("href")

        # prep check persistence
        page.click(".tab:nth-child(1)")
        page.wait_for_timeout(250)
        page.click(".prepcard")
        page.wait_for_timeout(250)
        page.locator(".checkrow").first.click()
        page.wait_for_timeout(600)
        inter["check_pressed"] = page.locator(".checkrow").first.get_attribute("aria-pressed")
        page.reload(wait_until="networkidle")
        page.wait_for_timeout(400)
        page.click(".prepcard")
        page.wait_for_timeout(300)
        inter["check_persisted"] = page.locator(".checkrow").first.get_attribute("aria-pressed")
        page.click(".sheethead .x")

        # domestic drive: all six nav tiles are links
        page.click(".tab:nth-child(1)")
        page.wait_for_timeout(200)
        page.locator(".chips .chip", has_text="강릉").first.click()
        page.wait_for_timeout(250)
        page.click(".tab:nth-child(3)")
        page.wait_for_timeout(250)
        inter["drive_domestic_tiles"] = page.locator(".navgrid .navtile").count()
        inter["drive_domestic_links"] = page.locator(".navgrid a").count()
        inter["drive_domestic_disabled"] = page.locator(".navgrid .navtile.disabled").count()

        # pi sheet fallback (not in Pi Browser)
        page.click(".tab:nth-child(1)")
        page.wait_for_timeout(200)
        page.wait_for_timeout(200)
        page.click(".piband")
        page.wait_for_timeout(250)
        page.click(".pisheet .btn.primary")
        page.wait_for_timeout(500)
        inter["pi_status"] = page.locator(".pi-status").inner_text()[:80]
        page.close()

        # Pi Browser flow with a stubbed SDK (skipped when WT_SKIP_PI_FLOW=1)
        if os.environ.get("WT_SKIP_PI_FLOW") == "1":
            browser.close()
            with open(f"{OUT}/report.json", "w") as f:
                json.dump(report, f, ensure_ascii=False, indent=1)
            print(json.dumps({"langs": len(report["langs"]), "issue_screens": sum(len(v["issues"]) for v in report["langs"].values()), "console": report["console"], "pageerrors": report["pageerrors"], "interactions": report["interactions"]}, ensure_ascii=False, indent=1))
            return
        pctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale="ko-KR")
        pp = pctx.new_page()
        attach(pp)
        pp.add_init_script("""
          try { localStorage.setItem('wt_lang_v1','ko'); } catch(e) {}
          window.Pi = {
            init: function(){},
            authenticate: function(){ return Promise.resolve({user:{uid:'1',username:'tester'}, accessToken:'t'}); },
            createPayment: function(data, cb){
              setTimeout(function(){ cb.onReadyForServerApproval('pay_test_1'); cb.onReadyForServerCompletion('pay_test_1','tx_test_1'); }, 80);
            }
          };
        """)
        pp.goto(BASE, wait_until="networkidle")
        pp.wait_for_timeout(500)
        pp.click(".piband")
        pp.wait_for_timeout(300)
        pp.click(".pisheet .btn.primary")
        pp.wait_for_timeout(900)
        inter["pi_flow_text"] = pp.locator(".pi-status").inner_text()[:80]
        inter["pi_flow_storage"] = pp.evaluate("localStorage.getItem('wt_pi_v1')")
        pp.close()
        browser.close()

    with open(f"{OUT}/report.json", "w") as f:
        json.dump(report, f, ensure_ascii=False, indent=1)

    total_issues = sum(len(v["issues"]) for v in report["langs"].values())
    print(json.dumps({
        "langs": len(report["langs"]),
        "issue_screens": total_issues,
        "console": report["console"][:6],
        "pageerrors": report["pageerrors"][:6],
        "interactions": report["interactions"],
    }, ensure_ascii=False, indent=1))
    for lang, v in report["langs"].items():
        for screen, issues in v["issues"].items():
            print("ISSUE", lang, screen, json.dumps(issues[:6], ensure_ascii=False))
    if report["pageerrors"] or [c for c in report["console"] if c["type"] == "error"]:
        sys.exit(2)


if __name__ == "__main__":
    main()
