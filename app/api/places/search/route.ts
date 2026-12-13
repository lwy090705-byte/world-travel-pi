import { NextRequest, NextResponse } from "next/server";
import type { Place } from "@/lib/place";
import { DICTS, isLang } from "@/lib/i18n";

export const dynamic = "force-dynamic";

const UA = "WorldTravelPi/1.0 (personal travel preview app; contact lwy090705@gmail.com)";

/* 같은 검색어 반복 호출을 줄이기 위한 메모리 캐시 (인스턴스 단위) */
const CACHE = new Map<string, { t: number; items: Place[] }>();
const TTL = 10 * 60 * 1000;
const MAX = 200;

/* "중국 장춘"처럼 국가명을 앞에 붙여 검색할 때 국가 필터로 쓴다 */
const COUNTRY_HINT: Record<string, string> = {
  중국: "cn", 중화인민공화국: "cn", 대만: "tw", 타이완: "tw", 일본: "jp", 미국: "us",
  영국: "gb", 프랑스: "fr", 독일: "de", 스페인: "es", 이탈리아: "it", 포르투갈: "pt",
  네덜란드: "nl", 스위스: "ch", 오스트리아: "at", 벨기에: "be", 그리스: "gr", 터키: "tr",
  체코: "cz", 헝가리: "hu", 폴란드: "pl", 크로아티아: "hr", 노르웨이: "no", 스웨덴: "se",
  덴마크: "dk", 핀란드: "fi", 아이슬란드: "is", 아일랜드: "ie", 러시아: "ru",
  태국: "th", 베트남: "vn", 인도네시아: "id", 싱가포르: "sg", 말레이시아: "my",
  필리핀: "ph", 인도: "in", 캄보디아: "kh", 라오스: "la", 미얀마: "mm", 몽골: "mn",
  호주: "au", 뉴질랜드: "nz", 캐나다: "ca", 멕시코: "mx", 브라질: "br", 아르헨티나: "ar",
  칠레: "cl", 페루: "pe", 콜롬비아: "co", 이집트: "eg", 모로코: "ma", 남아프리카공화국: "za",
  아랍에미리트: "ae", 두바이: "ae", 사우디아라비아: "sa", 카타르: "qa", 이스라엘: "il",
  하와이: "us", 괌: "gu", 사이판: "mp",
};

/* 언어별 국가 이름 (사전에 없는 나라도 ISO 코드를 현지어로) */
const REGION_LOCALE: Record<string, string> = { zh: "zh-CN", pt: "pt-BR" };
function regionName(cc: string, lang: string): string {
  try {
    const dn = new Intl.DisplayNames([REGION_LOCALE[lang] ?? lang], { type: "region" });
    return dn.of(cc.toUpperCase()) ?? "";
  } catch {
    return "";
  }
}

const LANG_HEADER: Record<string, string> = {
  ko: "ko,en", en: "en", ja: "ja,en", zh: "zh,en", es: "es,en", fr: "fr,en",
  de: "de,en", pt: "pt,en", vi: "vi,en", th: "th,en", id: "id,en", ru: "ru,en",
};

/* ------------------------------------------------------- 도시 별칭·대표 도시 */
type CityHint = { q: string; en?: string; cc: string; lat: number; lon: number; wiki: string; photo?: string; type?: string; alt?: string[] };

/**
 * 한자식 이름(장춘·북경…)과 대표 도시를 국가명 없이 바로 찾기 위한 표.
 * 좌표·위키 문서 제목은 위키데이터(P625·P18)에서 확인한 값.
 */
const CITY_HINTS: CityHint[] = [
  { q: "창춘", en: "Changchun", cc: "cn", lat: 43.88, lon: 125.3228, wiki: "창춘시", photo: "Changchun skyline with Ji Tower - panoramio.jpg", alt: ["장춘"] },
  { q: "베이징", en: "Beijing", cc: "cn", lat: 39.90403, lon: 116.407526, wiki: "베이징시", alt: ["북경"] },
  { q: "상하이", en: "Shanghai", cc: "cn", lat: 31.2325, lon: 121.4692, wiki: "상하이시", alt: ["상해"] },
  { q: "칭다오", en: "Qingdao", cc: "cn", lat: 36.1167, lon: 120.4, wiki: "칭다오시", alt: ["청도"] },
  { q: "난징", en: "Nanjing", cc: "cn", lat: 32.0608, lon: 118.7789, wiki: "난징시", alt: ["남경"] },
  { q: "다롄", en: "Dalian", cc: "cn", lat: 38.9, lon: 121.6, wiki: "다롄시", alt: ["대련"] },
  { q: "선양", en: "Shenyang", cc: "cn", lat: 41.8025, lon: 123.4281, wiki: "선양시", alt: ["심양"] },
  { q: "톈진", en: "Tianjin", cc: "cn", lat: 39.1467, lon: 117.2056, wiki: "톈진시", alt: ["천진"] },
  { q: "하이난", en: "Hainan", cc: "cn", lat: 20.0334, lon: 110.324, wiki: "하이난성", type: "province", alt: ["해남"] },
  { q: "광저우", en: "Guangzhou", cc: "cn", lat: 23.13, lon: 113.26, wiki: "광저우시" },
  { q: "히로시마", en: "Hiroshima", cc: "jp", lat: 34.3914, lon: 132.4519, wiki: "히로시마시" },
  { q: "후쿠오카", en: "Fukuoka", cc: "jp", lat: 33.5901, lon: 130.4017, wiki: "후쿠오카시", photo: "View of Meinohama and Ikinomatsubara from Mount Nagatare.jpg" },
  { q: "삿포로", en: "Sapporo", cc: "jp", lat: 43.0619, lon: 141.3544, wiki: "삿포로시" },
  { q: "오키나와", en: "Okinawa", cc: "jp", lat: 26.2122, lon: 127.6808, wiki: "오키나와현", type: "province" },
  { q: "나고야", en: "Nagoya", cc: "jp", lat: 35.1814, lon: 136.9064, wiki: "나고야시" },
  { q: "교토", en: "Kyoto", cc: "jp", lat: 35.0116, lon: 135.7681, wiki: "교토시" },
  { q: "프라하", en: "Prague", cc: "cz", lat: 50.0875, lon: 14.4214, wiki: "프라하", photo: "Petřín Tower View IMG 3020.JPG" },
  { q: "라스베이거스", en: "Las Vegas", cc: "us", lat: 36.1672, lon: -115.1486, wiki: "라스베이거스" },
];

const HINT_BY_ALIAS = new Map<string, CityHint>();
for (const h of CITY_HINTS) {
  for (const key of [h.q, h.en ?? "", ...(h.alt ?? [])]) if (key) HINT_BY_ALIAS.set(norm(key), h);
}

/* ---------------------------------------------------------------- 도시 사진 */
const PHOTO_CACHE = new Map<string, { img: string; page: string } | null>();
/* 지도·깃발·로고 같은 대표 이미지는 사진이 아니므로 건너뛴다 */
const BAD_PHOTO = /(locator|location|_map\b|\bmap\b|flag|logo|coat[\s_]of[\s_]arms|emblem|seal|\.svg|\.gif)/i;

async function wikiPagePhoto(wiki: string, title: string) {
  const u = new URL(`https://${wiki}.wikipedia.org/w/api.php`);
  u.searchParams.set("action", "query");
  u.searchParams.set("titles", title);
  u.searchParams.set("prop", "pageimages|pageprops");
  u.searchParams.set("piprop", "thumbnail");
  u.searchParams.set("pithumbsize", "1000");
  u.searchParams.set("redirects", "1");
  u.searchParams.set("format", "json");
  u.searchParams.set("formatversion", "2");
  const d = await getJson(u.toString(), 3000);
  const p = (d?.query?.pages ?? [])[0] as
    | { title?: string; missing?: boolean; thumbnail?: { source?: string }; pageprops?: { wikibase_item?: string } }
    | undefined;
  if (!p || p.missing || !p.title) return null;
  return { title: p.title, thumb: p.thumbnail?.source ?? "", qid: p.pageprops?.wikibase_item ?? "" };
}

function commonsThumb(file: string, width = 1000) {
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=${width}`;
}

function commonsFilePage(file: string) {
  return `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/\s+/g, "_"))}`;
}

/** 위키백과 문서 대표 이미지 → 없으면 위키데이터 P18 사진 */
async function photoFor(title: string, lang: string): Promise<{ img: string; page: string } | null> {
  const key = `${lang}:${norm(title)}`;
  if (PHOTO_CACHE.has(key)) return PHOTO_CACHE.get(key) ?? null;
  const wikis = [...new Set([lang, "ko", "en"])];
  let out: { img: string; page: string } | null = null;
  for (const wiki of wikis) {
    try {
      const p = await wikiPagePhoto(wiki, title);
      if (!p) continue;
      const page = `https://${wiki}.wikipedia.org/wiki/${encodeURIComponent(p.title.replace(/\s+/g, "_"))}`;
      if (p.thumb && !BAD_PHOTO.test(p.thumb)) {
        out = { img: p.thumb, page };
        break;
      }
      if (p.qid) {
        const ents = await wbEntities([p.qid], false);
        const files = (ents[p.qid]?.claims?.P18 ?? [])
          .map((c) => c.mainsnak?.datavalue?.value)
          .filter((v): v is string => typeof v === "string" && !BAD_PHOTO.test(v));
        if (files.length) {
          out = { img: commonsThumb(files[0]), page: commonsFilePage(files[0]) };
          break;
        }
      }
    } catch {
      /* 사진을 못 받아도 검색은 계속 */
    }
  }
  if (PHOTO_CACHE.size > 400) PHOTO_CACHE.clear();
  PHOTO_CACHE.set(key, out);
  return out;
}

const TYPE_SCORE: Record<string, number> = {
  country: 10, city: 9, municipality: 8, state: 8, province: 8, administrative: 8,
  region: 7, town: 7, county: 6, island: 6, borough: 5, district: 5, city_district: 5,
  village: 4, hamlet: 3, quarter: 3, suburb: 3, railway: 3, station: 3, tourism: 2,
  airport: 2, attraction: 2, locality: 2, other: 1, house: 0, road: 0, motorway: 0,
  street: 0, neighbourhood: 1,
};

const scoreOf = (type?: string) => TYPE_SCORE[(type ?? "").toLowerCase()] ?? 1;

type Cand = Place & { score: number };

function norm(s: string) {
  return s.trim().toLowerCase().replace(/\s+/g, "");
}

async function getJson(url: string, ms = 4500) {
  const r = await fetch(url, {
    headers: { "User-Agent": UA, "Accept-Language": "ko,en" },
    signal: AbortSignal.timeout(ms),
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

/* ------------------------------------------------------------------ Nominatim */
async function nominatim(q: string, lang: string, cc?: string): Promise<Cand[]> {
  const u = new URL("https://nominatim.openstreetmap.org/search");
  u.searchParams.set("q", q);
  u.searchParams.set("format", "jsonv2");
  u.searchParams.set("addressdetails", "1");
  u.searchParams.set("limit", "8");
  u.searchParams.set("accept-language", LANG_HEADER[lang] ?? "ko,en");
  if (cc) u.searchParams.set("countrycodes", cc);
  const d = await getJson(u.toString());
  if (!Array.isArray(d)) return [];
  return d.map((it: Record<string, unknown>) => {
    const a = (it.address ?? {}) as Record<string, string>;
    const type = String(it.addresstype ?? it.type ?? "");
    const name = String(it.name || String(it.display_name ?? "").split(",")[0] || "").trim();
    const state = a.state || a.province || a.region || a.county;
    return {
      id: `osm:${it.place_id}`,
      name,
      detail: [a.country, state && state !== name ? state : ""].filter(Boolean).join(" · "),
      lat: Number(it.lat),
      lon: Number(it.lon),
      cc: (a.country_code ?? "").toLowerCase(),
      country: a.country,
      type,
      src: "osm",
      score: scoreOf(type) + (norm(name) === norm(q) ? 2 : 0),
    } as Cand;
  }).filter((c: Cand) => Number.isFinite(c.lat) && Number.isFinite(c.lon) && c.name);
}

/* --------------------------------------------------------------------- Photon */
async function photon(q: string): Promise<Cand[]> {
  const u = new URL("https://photon.komoot.io/api/");
  u.searchParams.set("q", q);
  u.searchParams.set("limit", "6");
  u.searchParams.set("lang", "en");
  const d = await getJson(u.toString());
  const feats = Array.isArray(d?.features) ? d.features : [];
  return feats.map((f: { properties: Record<string, string>; geometry: { coordinates: number[] } }) => {
    const p = f.properties ?? {};
    const type = String(p.type ?? p.osm_value ?? "");
    return {
      id: `ph:${p.osm_type ?? "x"}${p.osm_id ?? Math.random()}`,
      name: String(p.name ?? "").trim(),
      detail: [p.country, p.state && p.state !== p.name ? p.state : ""].filter(Boolean).join(" · "),
      lat: Number(f.geometry?.coordinates?.[1]),
      lon: Number(f.geometry?.coordinates?.[0]),
      cc: String(p.countrycode ?? "").toLowerCase(),
      country: p.country,
      type,
      src: "photon",
      score: scoreOf(type),
    } as Cand;
  }).filter((c: Cand) => Number.isFinite(c.lat) && Number.isFinite(c.lon) && c.name);
}

/* ------------------------------------------------------- 위키백과·위키데이터 */
const COUNTRY_ISO = new Map<string, { cc: string; label: string }>();
const ISO_BY_NAME: Record<string, string> = Object.fromEntries(
  Object.entries(COUNTRY_HINT).map(([name, cc]) => [name, cc])
);

async function wbEntities(ids: string[], withLabels: boolean) {
  const u = new URL("https://www.wikidata.org/w/api.php");
  u.searchParams.set("action", "wbgetentities");
  u.searchParams.set("ids", ids.join("|"));
  u.searchParams.set("props", withLabels ? "claims|labels" : "claims");
  u.searchParams.set("languages", "ko|en");
  u.searchParams.set("format", "json");
  const d = await getJson(u.toString());
  return (d?.entities ?? {}) as Record<string, { claims?: Record<string, { mainsnak?: { datavalue?: { value?: unknown } } }[]>; labels?: Record<string, { value?: string }> }>;
}

function claimValue(ent: { claims?: Record<string, { mainsnak?: { datavalue?: { value?: unknown } } }[]> }, prop: string): unknown {
  return ent?.claims?.[prop]?.[0]?.mainsnak?.datavalue?.value;
}

async function countryInfo(qid: string): Promise<{ cc: string; label: string } | null> {
  if (COUNTRY_ISO.has(qid)) return COUNTRY_ISO.get(qid)!;
  try {
    const ents = await wbEntities([qid], true);
    const e = ents[qid];
    const cc = String(claimValue(e, "P297") ?? "").toLowerCase();
    const label = e?.labels?.ko?.value ?? e?.labels?.en?.value ?? "";
    if (!cc) return null;
    const out = { cc, label };
    COUNTRY_ISO.set(qid, out);
    return out;
  } catch {
    return null;
  }
}

function typeFromTitle(title: string): string {
  if (/(시|City)$/.test(title)) return "city";
  if (/(도|주|성|State|Province)$/.test(title)) return "state";
  if (/(국|Country)$/.test(title)) return "country";
  if (/(섬|Island)$/.test(title)) return "island";
  if (/(군|County)$/.test(title)) return "county";
  return "place";
}

function cleanTitle(title: string): string {
  const t = title.replace(/\s*\(.*?\)\s*$/, "");
  const stripped = t.replace(/(시|도|주|성|국|섬|군|구)$/, "");
  return stripped.length >= 2 ? stripped : t;
}

async function wikiPlaces(q: string): Promise<Cand[]> {
  const u = new URL("https://ko.wikipedia.org/w/api.php");
  u.searchParams.set("action", "query");
  u.searchParams.set("generator", "search");
  u.searchParams.set("gsrsearch", q);
  u.searchParams.set("gsrlimit", "5");
  u.searchParams.set("prop", "coordinates|pageprops");
  u.searchParams.set("format", "json");
  u.searchParams.set("formatversion", "2");
  const d = await getJson(u.toString());
  const pages: { title: string; coordinates?: { lat: number; lon: number }[]; pageprops?: { wikibase_item?: string } }[] =
    Array.isArray(d?.query?.pages) ? d.query.pages : [];
  const out: Cand[] = [];
  const pending: { title: string; qid: string }[] = [];
  for (const p of pages) {
    const c = p.coordinates?.[0];
    if (c && Number.isFinite(c.lat)) out.push({ ...wikiPlace(p.title, c.lat, c.lon), })
    else if (p.pageprops?.wikibase_item) pending.push({ title: p.title, qid: p.pageprops.wikibase_item });
  }
  if (!pending.length) return out;
  let ents: Awaited<ReturnType<typeof wbEntities>> = {};
  try {
    ents = await wbEntities(pending.map((x) => x.qid), false);
  } catch {
    return out;
  }
  const countryQids = new Set<string>();
  const rows: { title: string; qid: string; lat: number; lon: number; cq: string }[] = [];
  for (const it of pending) {
    const e = ents[it.qid];
    const c = claimValue(e, "P625") as { latitude?: number; longitude?: number } | undefined;
    const cq = (claimValue(e, "P17") as { id?: string } | undefined)?.id ?? "";
    if (c && Number.isFinite(c.latitude) && Number.isFinite(c.longitude)) {
      rows.push({ title: it.title, qid: it.qid, lat: c.latitude!, lon: c.longitude!, cq });
      if (cq) countryQids.add(cq);
    }
  }
  const countries = new Map<string, { cc: string; label: string }>();
  await Promise.all([...countryQids].slice(0, 4).map(async (cq) => {
    const info = await countryInfo(cq);
    if (info) countries.set(cq, info);
  }));
  for (const r of rows) {
    const info = countries.get(r.cq);
    out.push({ ...wikiPlace(r.title, r.lat, r.lon), id: `wiki:${r.qid}`, cc: info?.cc, country: info?.label });
  }
  return out;
}

function wikiPlace(title: string, lat: number, lon: number): Cand {
  const type = typeFromTitle(title);
  return {
    id: `wiki:${title}`,
    name: cleanTitle(title),
    detail: "",
    lat,
    lon,
    type,
    src: "wiki",
    score: scoreOf(type) + 1,
  };
}

/* ------------------------------------------------------------------ 합치기 */
function merge(all: Cand[], q: string): Place[] {
  const nq = norm(q);
  const seen: Cand[] = [];
  for (const c of all) {
    if (!c.name) continue;
    const dup = seen.find((s) => norm(s.name) === norm(c.name) && Math.abs((s.lat ?? 0) - (c.lat ?? 0)) < 0.6 && Math.abs((s.lon ?? 0) - (c.lon ?? 0)) < 0.6);
    if (dup) {
      if (c.score > dup.score) Object.assign(dup, c);
      continue;
    }
    seen.push(c);
  }
  const boosted = seen.map((c) => {
    let s = c.score;
    const n = norm(c.name);
    if (n === nq) s += 3;
    else if (n.startsWith(nq) || nq.startsWith(n)) s += 1;
    if (c.country && ISO_BY_NAME[c.country] && nq.includes(norm(c.country))) s += 2;
    return { ...c, score: s };
  });
  boosted.sort((a, b) => b.score - a.score);
  const strong = boosted.some((c) => c.score >= 5);
  const kept = boosted.filter((c) => (strong ? c.score >= 3 : c.score > 0));
  return kept.slice(0, 6).map(({ score: _score, ...rest }) => rest);
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const raw = (url.searchParams.get("q") ?? "").trim();
  const lang = url.searchParams.get("lang") ?? "ko";
  if (!raw) return NextResponse.json({ ok: true, items: [] });
  const key = `${lang}:${raw.toLowerCase()}`;
  const hit = CACHE.get(key);
  if (hit && Date.now() - hit.t < TTL) return NextResponse.json({ ok: true, items: hit.items, cached: true });

  /* "중국 장춘" → 국가 필터 cn + "장춘" */
  const tokens = raw.split(/\s+/);
  let cc: string | undefined;
  let q = raw;
  if (tokens.length > 1 && COUNTRY_HINT[tokens[0]]) {
    cc = COUNTRY_HINT[tokens[0]];
    q = tokens.slice(1).join(" ");
  } else if (COUNTRY_HINT[raw]) {
    cc = COUNTRY_HINT[raw];
  }

  /* 한자식·통칭 도시 이름은 국가명 없이도 그 도시로 (장춘→창춘, 북경→베이징) */
  if (cc === "cn" && norm(q) === norm("광주")) q = "광저우";
  let hint = HINT_BY_ALIAS.get(norm(q));
  if (hint && cc && hint.cc !== cc) hint = undefined;
  if (hint) cc = hint.cc;
  const hintId = hint ? `hint:${hint.cc}:${norm(hint.q)}` : "";
  const searchQ = hint ? hint.q : q;

  let cands: Cand[] = [];
  try {
    cands = await nominatim(searchQ, lang, cc);
  } catch {
    cands = [];
  }
  if (cands.length === 0) {
    try {
      cands = await photon(searchQ);
    } catch {
      cands = [];
    }
  }
  /* 별칭 도시는 좌표까지 알고 있으니 후보를 직접 넣어 첫 자리를 지켜 준다 */
  if (hint) {
    const seed = cands.find(
      (c) =>
        c.cc === hint!.cc &&
        Math.abs((c.lat ?? 99) - hint!.lat) < 0.5 &&
        Math.abs((c.lon ?? 99) - hint!.lon) < 0.5 &&
        !!c.detail
    );
    cands.unshift({
      id: hintId,
      name: lang === "ko" || !hint.en ? hint.q : hint.en,
      detail: seed?.detail ?? "",
      lat: hint.lat,
      lon: hint.lon,
      cc: hint.cc,
      type: hint.type ?? "city",
      src: "hint",
      score: 20,
    });
  }
  const best = cands.reduce((m, c) => Math.max(m, c.score), 0);
  if (best < 6) {
    try {
      const w = await wikiPlaces(raw);
      cands = [...cands, ...w];
    } catch {
      /* 위키 검색 실패는 무시하고 진행 */
    }
  }
  let items = merge(cands, searchQ);
  if (hint) {
    /* 같은 국가·같은 권역의 도시만 남긴다 (장춘 → 한국 '장춘리', 베이징역 같은 동명 지명 제외) */
    const hy = norm(hint.q);
    items = items.filter((it) => {
      if (it.id === hintId) return true;
      if (it.cc && it.cc !== hint.cc) return false;
      if (scoreOf(it.type) < 6) return false;
      if (Math.abs((it.lat ?? 99) - hint.lat) > 1.2 || Math.abs((it.lon ?? 99) - hint.lon) > 1.2) return false;
      const n = norm(it.name);
      /* 힌트 도시와 이름이 겹치는 행정구역(창춘시·하이난성)은 하나로 */
      return !(n.startsWith(hy) || hy.startsWith(n));
    });
  }

  /* 대표 사진: 앞쪽 3곳 — 힌트 도시는 지정 사진, 나머지는 위키백과 대표 이미지 */
  await Promise.all(
    items.slice(0, 3).map(async (it) => {
      if (hint && it.id === hintId && hint.photo) {
        it.img = commonsThumb(hint.photo);
        it.imgPage = commonsFilePage(hint.photo);
        return;
      }
      const title =
        it.id === hintId && hint
          ? hint.wiki
          : it.src === "wiki" && it.id.startsWith("wiki:") && !/^wiki:Q\d+$/.test(it.id)
            ? it.id.slice(5)
            : it.name;
      const ph = await photoFor(title, lang);
      if (ph) {
        it.img = ph.img;
        it.imgPage = ph.page;
      }
    })
  );
  const dict = isLang(lang) ? DICTS[lang] : DICTS.ko;
  for (const it of items) {
    if (it.cc) {
      const key = `country.${it.cc}`;
      const known = (dict as Record<string, string>)[key];
      if (known) it.country = known;
      else if (!it.country) it.country = regionName(it.cc, lang) || it.cc.toUpperCase();
    }
    if (!it.detail || it.detail === it.name) it.detail = it.country && it.country !== it.name ? it.country : "";
  }
  if (CACHE.size > MAX) CACHE.clear();
  CACHE.set(key, { t: Date.now(), items });
  return NextResponse.json({ ok: true, items });
}
