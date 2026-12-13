#!/usr/bin/env python3
"""Fetch travel photos from Wikimedia Commons, crop them and save as webp.

Run: python3 scripts/fetch_images.py
Writes public/images/*.webp and public/images/credits.json
"""
import json
import os
import sys
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "mock-src")
OUT = os.path.join(ROOT, "public", "images")
os.makedirs(OUT, exist_ok=True)
os.makedirs(SRC, exist_ok=True)

UA = "WorldTravelPi/1.0 (personal travel preview app; contact lwy090705@gmail.com)"
API = "https://commons.wikimedia.org/w/api.php"

# key -> (search term, target width, target height, reject words)
JOBS = {
    # destination heroes
    "dest-jeju": ("Seongsan Ilchulbong peak", 1000, 620, ["map", "diagram", "seongsan-eup"]),
    "dest-gyeongju": ("Bulguksa", 1000, 620, ["map", "plan", "diagram"]),
    "dest-osaka": ("Dotonbori Osaka night", 1000, 620, ["map", "diagram"]),
    "dest-bangkok": ("Wat Arun Bangkok river", 1000, 620, ["map", "diagram"]),
    "dest-paris": ("Eiffel Tower Paris", 1000, 620, ["map", "diagram"]),
    "dest-london": ("Tower Bridge London", 1000, 620, ["map", "diagram"]),
    "dest-newyork": ("Manhattan skyline sunset", 1000, 620, ["map", "diagram"]),
    "dest-danang": ("Da Nang beach Vietnam", 1000, 620, ["map", "diagram"]),
    "dest-gangneung": ("Gyeongpo beach Gangneung", 1000, 620, ["map", "diagram"]),
    "dest-busan": ("Haeundae beach Busan", 1000, 620, ["map", "diagram"]),
    "dest-tokyo": ("Tokyo skyline Shinjuku", 1000, 620, ["map", "diagram"]),
    # stays
    "stay-1": ("hotel room bed interior", 640, 440, ["map", "floor plan", "diagram"]),
    "stay-2": ("hotel swimming pool resort", 640, 440, ["map", "diagram"]),
    "stay-3": ("hanok Korea house roof", 640, 440, ["map", "diagram"]),
    "stay-4": ("hotel suite living room", 640, 440, ["map", "diagram"]),
    "stay-5": ("ryokan room tatami", 640, 440, ["map", "diagram"]),
    "stay-6": ("hotel lobby interior", 640, 440, ["map", "diagram"]),
    "stay-7": ("hotel bedroom window city view", 640, 440, ["map", "diagram"]),
    "stay-8": ("beach resort bungalow", 640, 440, ["map", "diagram"]),
    # foods
    "food-busan-1": ("dwaeji gukbap", 460, 340, ["map", "diagram"]),
    "food-busan-2": ("milmyeon", 460, 340, ["map", "diagram"]),
    "food-busan-3": ("eomuk fish cake", 460, 340, ["map", "diagram"]),
    "food-busan-4": ("Korean sweet pancake hotteok", 460, 340, ["map", "diagram"]),
    "food-jeju-1": ("samgyeopsal pork belly", 460, 340, ["map", "diagram"]),
    "food-jeju-2": ("gogi guksu", 460, 340, ["map", "diagram"]),
    "food-jeju-3": ("haemultang seafood soup", 460, 340, ["map", "diagram"]),
    "food-jeju-4": ("hallabong citrus", 460, 340, ["map", "diagram"]),
    "food-gyeongju-1": ("Hwangnam bread", 460, 340, ["map", "diagram"]),
    "food-gyeongju-2": ("Korean hanjeongsik", 460, 340, ["map", "diagram"]),
    "food-gyeongju-3": ("Korean lettuce wrap ssam", 460, 340, ["map", "diagram"]),
    "food-gyeongju-4": ("Korean green tea ceremony", 460, 340, ["map", "diagram"]),
    "food-tokyo-1": ("sushi platter", 460, 340, ["map", "diagram"]),
    "food-tokyo-2": ("tonkotsu ramen", 460, 340, ["map", "diagram"]),
    "food-tokyo-3": ("monjayaki", 460, 340, ["map", "diagram"]),
    "food-tokyo-4": ("matcha latte", 460, 340, ["map", "diagram"]),
    "food-osaka-1": ("takoyaki", 460, 340, ["map", "diagram"]),
    "food-osaka-2": ("okonomiyaki", 460, 340, ["map", "diagram"]),
    "food-osaka-3": ("kushikatsu skewers", 460, 340, ["map", "diagram"]),
    "food-osaka-4": ("melonpan", 460, 340, ["map", "diagram"]),
    "food-bangkok-1": ("pad thai", 460, 340, ["map", "diagram"]),
    "food-bangkok-2": ("tom yum goong", 460, 340, ["map", "diagram"]),
    "food-bangkok-3": ("mango sticky rice", 460, 340, ["map", "diagram"]),
    "food-bangkok-4": ("Thai iced tea", 460, 340, ["map", "diagram"]),
    "food-paris-1": ("croissant", 460, 340, ["map", "diagram"]),
    "food-paris-2": ("steak frites", 460, 340, ["map", "diagram"]),
    "food-paris-3": ("macarons", 460, 340, ["map", "diagram"]),
    "food-paris-4": ("French cafe terrasse", 460, 340, ["map", "diagram"]),
    "food-london-1": ("fish and chips", 460, 340, ["map", "diagram"]),
    "food-london-2": ("afternoon tea scones", 460, 340, ["map", "diagram"]),
    "food-london-3": ("Sunday roast", 460, 340, ["map", "diagram"]),
    "food-london-4": ("English breakfast", 460, 340, ["map", "diagram"]),
    "food-newyork-1": ("bagel", 460, 340, ["map", "diagram"]),
    "food-newyork-2": ("New York style pizza", 460, 340, ["map", "diagram"]),
    "food-newyork-3": ("New York cheesecake", 460, 340, ["map", "diagram"]),
    "food-newyork-4": ("cocktail bar interior", 460, 340, ["map", "diagram"]),
    "food-danang-1": ("banh mi", 460, 340, ["map", "diagram"]),
    "food-danang-2": ("pho bo", 460, 340, ["map", "diagram"]),
    "food-danang-3": ("grilled seafood Vietnam", 460, 340, ["map", "diagram"]),
    "food-danang-4": ("Vietnamese coffee", 460, 340, ["map", "diagram"]),
    # new continents (Oceania / Middle East-Africa / South America)
    "dest-sydney": ("Sydney Opera House Circular Quay", 1000, 620, ["map", "diagram", "plan"]),
    "dest-goldcoast": ("Gold Coast Queensland beach skyline", 1000, 620, ["map", "diagram"]),
    "dest-dubai": ("Dubai skyline Burj Khalifa", 1000, 620, ["map", "diagram"]),
    "dest-cairo": ("Great Pyramids Giza", 1000, 620, ["map", "diagram"]),
    "dest-rio": ("Rio de Janeiro Sugarloaf Mountain", 1000, 620, ["map", "diagram"]),
    "dest-saopaulo": ("Sao Paulo skyline", 1000, 620, ["map", "diagram"]),
    "food-sydney-1": ("meat pie pastry", 460, 340, ["map", "diagram"]),
    "food-sydney-2": ("barramundi fillet", 460, 340, ["map", "diagram"]),
    "food-sydney-3": ("flat white coffee cup", 460, 340, ["map", "diagram"]),
    "food-dubai-1": ("shawarma sandwich", 460, 340, ["map", "diagram"]),
    "food-dubai-2": ("hummus plate", 460, 340, ["map", "diagram"]),
    "food-dubai-3": ("Arabic mezze", 460, 340, ["map", "diagram"]),
    "food-cairo-1": ("koshari", 460, 340, ["map", "diagram"]),
    "food-cairo-2": ("falafel", 460, 340, ["map", "diagram"]),
    "food-cairo-3": ("mint tea glass", 460, 340, ["map", "diagram"]),
    "food-rio-1": ("feijoada", 460, 340, ["map", "diagram"]),
    "food-rio-2": ("pao de queijo", 460, 340, ["map", "diagram"]),
    "food-rio-3": ("acai bowl", 460, 340, ["map", "diagram"]),
    # global expansion (북미·유럽·남미·오세아니아·중동아프리카·아시아)
    "dest-la": ("Santa Monica Pier Los Angeles", 1000, 620, ["map", "diagram"]),
    "dest-honolulu": ("Waikiki Beach Diamond Head", 1000, 620, ["map", "diagram"]),
    "dest-vancouver": ("Vancouver skyline Canada Place", 1000, 620, ["map", "diagram"]),
    "dest-rome": ("Colosseum Rome exterior", 1000, 620, ["map", "diagram", "plan"]),
    "dest-barcelona": ("Sagrada Familia Barcelona", 1000, 620, ["map", "diagram", "plan"]),
    "dest-buenosaires": ("Caminito La Boca Buenos Aires", 1000, 620, ["map", "diagram"]),
    "dest-cusco": ("Machu Picchu Peru", 1000, 620, ["map", "diagram"]),
    "dest-melbourne": ("Melbourne skyline Yarra River", 1000, 620, ["map", "diagram"]),
    "dest-queenstown": ("Queenstown Lake Wakatipu", 1000, 620, ["map", "diagram"]),
    "dest-abudhabi": ("Sheikh Zayed Grand Mosque", 1000, 620, ["map", "diagram", "plan"]),
    "dest-capetown": ("Cape Town city Table Mountain view", 1000, 620, ["map", "diagram"]),
    "dest-bali": ("Pura Ulun Danu Bratan lake temple", 1000, 620, ["map", "diagram"]),
    "dest-taipei": ("Taipei 101 skyline", 1000, 620, ["map", "diagram"]),
    "dest-singapore": ("Marina Bay Sands Singapore", 1000, 620, ["map", "diagram"]),
    "dest-shanghai": ("Shanghai Bund skyline", 1000, 620, ["map", "diagram"]),
    "food-la-1": ("cheeseburger", 460, 340, ["map", "diagram"]),
    "food-la-2": ("taco plate", 460, 340, ["map", "diagram"]),
    "food-la-3": ("acai bowl", 460, 340, ["map", "diagram"]),
    "food-honolulu-1": ("poke bowl", 460, 340, ["map", "diagram"]),
    "food-honolulu-2": ("malasada", 460, 340, ["map", "diagram"]),
    "food-honolulu-3": ("loco moco", 460, 340, ["map", "diagram"]),
    "food-vancouver-1": ("salmon taco", 460, 340, ["map", "diagram"]),
    "food-vancouver-2": ("hot dog", 460, 340, ["map", "diagram"]),
    "food-vancouver-3": ("dungeness crab", 460, 340, ["map", "diagram"]),
    "food-rome-1": ("carbonara pasta", 460, 340, ["map", "diagram"]),
    "food-rome-2": ("pizza al taglio", 460, 340, ["map", "diagram"]),
    "food-rome-3": ("gelato", 460, 340, ["map", "diagram"]),
    "food-barcelona-1": ("tapas bar", 460, 340, ["map", "diagram"]),
    "food-barcelona-2": ("jamon iberico", 460, 340, ["map", "diagram"]),
    "food-barcelona-3": ("churros chocolate", 460, 340, ["map", "diagram"]),
    "food-buenosaires-1": ("asado steak", 460, 340, ["map", "diagram"]),
    "food-buenosaires-2": ("empanada", 460, 340, ["map", "diagram"]),
    "food-buenosaires-3": ("medialuna", 460, 340, ["map", "diagram"]),
    "food-cusco-1": ("chicharron", 460, 340, ["map", "diagram"]),
    "food-cusco-2": ("quinoa soup", 460, 340, ["map", "diagram"]),
    "food-cusco-3": ("coca tea", 460, 340, ["map", "diagram"]),
    "food-melbourne-1": ("sausage roll", 460, 340, ["map", "diagram"]),
    "food-melbourne-2": ("flat white coffee", 460, 340, ["map", "diagram"]),
    "food-melbourne-3": ("dim sum", 460, 340, ["map", "diagram"]),
    "food-queenstown-1": ("hamburger", 460, 340, ["map", "diagram"]),
    "food-queenstown-2": ("green mussels", 460, 340, ["map", "diagram"]),
    "food-queenstown-3": ("meat pie", 460, 340, ["map", "diagram"]),
    "food-abudhabi-1": ("shawarma", 460, 340, ["map", "diagram"]),
    "food-abudhabi-2": ("arabic coffee dates", 460, 340, ["map", "diagram"]),
    "food-abudhabi-3": ("kebab plate", 460, 340, ["map", "diagram"]),
    "food-capetown-1": ("bobotie", 460, 340, ["map", "diagram"]),
    "food-capetown-2": ("braai barbecue", 460, 340, ["map", "diagram"]),
    "food-capetown-3": ("flat white coffee", 460, 340, ["map", "diagram"]),
    "food-bali-1": ("nasi campur", 460, 340, ["map", "diagram"]),
    "food-bali-2": ("babi guling", 460, 340, ["map", "diagram"]),
    "food-bali-3": ("kopi luwak coffee", 460, 340, ["map", "diagram"]),
    "food-taipei-1": ("fried chicken taiwan", 460, 340, ["map", "diagram"]),
    "food-taipei-2": ("xiaolongbao", 460, 340, ["map", "diagram"]),
    "food-taipei-3": ("bubble tea", 460, 340, ["map", "diagram"]),
    "food-singapore-1": ("hainanese chicken rice", 460, 340, ["map", "diagram"]),
    "food-singapore-2": ("sushi platter", 460, 340, ["map", "diagram"]),
    "food-singapore-3": ("kaya toast", 460, 340, ["map", "diagram"]),
    "food-shanghai-1": ("sheng jian bao", 460, 340, ["map", "diagram"]),
    "food-shanghai-2": ("xiaolongbao", 460, 340, ["map", "diagram"]),
    "food-shanghai-3": ("jasmine tea", 460, 340, ["map", "diagram"]),
}

LOCAL = {
    "dest-gangneung": "mock-src/card_gyeongpo.jpg",
    "dest-busan": "mock-src/card_haeundae.jpg",
    "dest-tokyo": "mock-src/tokyo_wide.jpg",
    "food-gangneung-1": "mock-src/food_mulhoe.jpg",
    "food-gangneung-2": "mock-src/food_sundubu.jpg",
    "food-gangneung-3": "mock-src/food_gamja.jpg",
    "food-gangneung-4": "mock-src/food_cafe.jpg",
    "stay-gangneung-1": "mock-src/stay_cmark.jpg",
    "stay-gangneung-2": "mock-src/stay_skybay.jpg",
    "stay-gangneung-3": "mock-src/stay_hanok.jpg",
    "stay-jeju-1": "mock-src/stay_hero.jpg",
    "stay-tokyo-1": "mock-src/stay_tokyo.jpg",
}


def api(params):
    url = API + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def search(term, count=10):
    data = api(
        {
            "action": "query",
            "generator": "search",
            "gsrsearch": f"filetype:bitmap {term}",
            "gsrnamespace": "6",
            "gsrlimit": str(count),
            "prop": "imageinfo",
            "iiprop": "url|size|mime|extmetadata",
            "iiurlwidth": "1400",
            "format": "json",
        }
    )
    pages = data.get("query", {}).get("pages", {})
    out = []
    for p in pages.values():
        ii = p.get("imageinfo", [{}])[0]
        if not ii:
            continue
        if ii.get("mime") not in ("image/jpeg", "image/png"):
            continue
        out.append(
            {
                "title": p.get("title", ""),
                "index": p.get("index", 99),
                "w": ii.get("width", 0),
                "h": ii.get("height", 0),
                "thumb": ii.get("thumburl") or ii.get("url"),
                "page": ii.get("descriptionurl", ""),
                "meta": ii.get("extmetadata", {}),
                "mime": ii.get("mime"),
            }
        )
    out.sort(key=lambda x: x["index"])
    return out


def get_credit(meta):
    def val(k):
        v = meta.get(k, {}).get("value", "")
        if isinstance(v, str):
            return v.strip()
        return ""

    import re

    artist = re.sub("<[^>]+>", "", val("Artist"))
    lic = val("LicenseShortName")
    return {"artist": artist[:120], "license": lic, "page": None}


def pick(results, need_w, need_h, reject):
    for r in results:
        t = r["title"].lower()
        if any(w in t for w in reject):
            continue
        if r["w"] < need_w * 0.8 or r["h"] < need_h * 0.8:
            continue
        ratio = r["w"] / max(1, r["h"])
        target = need_w / need_h
        if ratio < target * 0.55:
            continue
        return r
    return None


def save_thumb(url, path):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as r, open(path, "wb") as f:
        f.write(r.read())


def main():
    from PIL import Image

    credits = {}
    cpath = os.path.join(OUT, "credits.json")
    if os.path.exists(cpath):
        try:
            with open(cpath) as f:
                credits = json.load(f)
        except Exception:  # noqa: BLE001
            credits = {}
    missing = []
    for key, (term, w, h, reject) in JOBS.items():
        dst = os.path.join(OUT, key + ".webp")
        if os.path.exists(dst):
            continue
        local = LOCAL.get(key)
        raw = os.path.join(SRC, key + ".raw")
        if local:
            src = os.path.join(ROOT, local)
            img = Image.open(src).convert("RGB")
            credits[key] = {"source": "시안 제작 이미지", "title": local}
        else:
            try:
                results = search(term)
            except Exception as e:  # noqa: BLE001
                print("SEARCH FAIL", key, e)
                missing.append(key)
                continue
            best = pick(results, w, h, reject)
            if not best:
                print("NO MATCH", key, term, [r["title"] for r in results[:4]])
                missing.append(key)
                continue
            try:
                save_thumb(best["thumb"], raw)
                img = Image.open(raw).convert("RGB")
            except Exception as e:  # noqa: BLE001
                print("DL FAIL", key, e)
                missing.append(key)
                continue
            c = get_credit(best["meta"])
            c["page"] = best["page"]
            c["title"] = best["title"]
            credits[key] = c
        # crop to target aspect
        sw, sh = img.size
        target = w / h
        sr = sw / sh
        if sr > target:
            nw = int(sh * target)
            left = (sw - nw) // 2
            img = img.crop((left, 0, left + nw, sh))
        elif sr < target:
            nh = int(sw / target)
            top = (sh - nh) // 3
            img = img.crop((0, top, sw, top + nh))
        img = img.resize((w, h), Image.LANCZOS)
        img.save(dst, "WEBP", quality=82, method=6)
        print("OK", key, img.size, os.path.getsize(dst) // 1024, "KB")
    with open(os.path.join(OUT, "credits.json"), "w") as f:
        json.dump(credits, f, ensure_ascii=False, indent=1)
    print("MISSING:", missing)


if __name__ == "__main__":
    main()
