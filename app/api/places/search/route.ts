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

const LANG_HEADER: Record<string, string> = {
  ko: "ko,en", en: "en", ja: "ja,en", zh: "zh,en", es: "es,en", fr: "fr,en",
  de: "de,en", pt: "pt,en", vi: "vi,en", th: "th,en", id: "id,en", ru: "ru,en",
};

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

  let cands: Cand[] = [];
  try {
    cands = await nominatim(q, lang, cc);
  } catch {
    cands = [];
  }
  if (cands.length === 0) {
    try {
      cands = await photon(q);
    } catch {
      cands = [];
    }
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
  const items = merge(cands, q);
  const dict = isLang(lang) ? DICTS[lang] : DICTS.ko;
  for (const it of items) {
    if (it.cc) {
      const key = `country.${it.cc}`;
      const known = (dict as Record<string, string>)[key];
      if (known) it.country = known;
      else if (!it.country) it.country = it.cc.toUpperCase();
    }
    if (!it.detail || it.detail === it.name) it.detail = it.country && it.country !== it.name ? it.country : "";
  }
  if (CACHE.size > MAX) CACHE.clear();
  CACHE.set(key, { t: Date.now(), items });
  return NextResponse.json({ ok: true, items });
}
