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
/**
 * 지도·도표·깃발·로고·문장 같은 그림은 대표 사진이 아니므로 건너뛴다.
 * (산토리니의 GR_Thira.PNG 같은 지도 PNG, locator map, .svg 등)
 */
const BAD_PHOTO =
  /(locator|location[\s_-]?map|_map\b|\bmap\b|map_of|\bmaps\b|karte|relief|topograph|diagram|\bchart\b|flag|logo|coat[\s_]of[\s_]arms|emblem|\bseal\b|\.svg|\.gif|\.png|\.tif|\.tiff)/i;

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

/** 한국어 문서 제목 → 영어 위키백과 제목 (커먼즈 사진 검색어로 쓴다) */
async function englishTitle(title: string): Promise<string> {
  try {
    const u = new URL("https://ko.wikipedia.org/w/api.php");
    u.searchParams.set("action", "query");
    u.searchParams.set("titles", title);
    u.searchParams.set("prop", "langlinks");
    u.searchParams.set("lllang", "en");
    u.searchParams.set("redirects", "1");
    u.searchParams.set("format", "json");
    u.searchParams.set("formatversion", "2");
    const d = await getJson(u.toString(), 2500);
    const p = (d?.query?.pages ?? [])[0] as { langlinks?: { title?: string }[] } | undefined;
    return p?.langlinks?.[0]?.title ?? "";
  } catch {
    return "";
  }
}

/** 위키백과 문서 대표 이미지 → 없거나 부적합하면 위키데이터 P18 → 커먼즈 사진 검색 */
async function photoFor(title: string, lang: string, searchName?: string): Promise<{ img: string; page: string } | null> {
  const key = `${lang}:${norm(title)}:${norm(searchName ?? "")}`;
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
  /* 문서에 쓸 만한 사진이 없으면 커먼즈에서 도시 풍경 사진을 찾는다 (한국어·영어 이름 모두) */
  if (!out && searchName) {
    /* OSM 이름의 괄호·별칭(코타키나발루（야비）)은 사진 검색어에서 뺀다 */
    const cleanName = searchName.replace(/[（(].*?[）)]/g, "").replace(/\s+/g, " ").trim();
    const en = await englishTitle(cleanName);
    const base = en || cleanName;
    const queries = [`${base} skyline`, `${base} panorama`, base];
    for (const q of queries) {
      try {
        const ph = await commonsSearchPhoto(q);
        if (ph) {
          out = ph;
          break;
        }
      } catch {
        /* 다음 후보로 */
      }
    }
  }
  if (PHOTO_CACHE.size > 400) PHOTO_CACHE.clear();
  PHOTO_CACHE.set(key, out);
  return out;
}

/** 커먼즈 파일 검색 — 지도·깃발을 건너뛰고 가로 사진만 고른다 */
async function commonsSearchPhoto(q: string): Promise<{ img: string; page: string } | null> {
  const u = new URL("https://commons.wikimedia.org/w/api.php");
  u.searchParams.set("action", "query");
  u.searchParams.set("generator", "search");
  u.searchParams.set("gsrsearch", q);
  u.searchParams.set("gsrnamespace", "6");
  u.searchParams.set("gsrlimit", "6");
  u.searchParams.set("prop", "imageinfo");
  u.searchParams.set("iiprop", "url|size");
  u.searchParams.set("iiurlwidth", "1000");
  u.searchParams.set("format", "json");
  u.searchParams.set("formatversion", "2");
  const d = await getJson(u.toString(), 3500);
  const pages = Array.isArray(d?.query?.pages) ? d.query.pages : [];
  for (const p of pages as {
    title?: string;
    imageinfo?: { thumburl?: string; url?: string; width?: number; height?: number }[];
  }[]) {
    const title = p.title ?? "";
    const ii = p.imageinfo?.[0];
    const src = ii?.thumburl || ii?.url || "";
    if (!title || !src) continue;
    if (BAD_PHOTO.test(title) || BAD_PHOTO.test(src)) continue;
    const w = ii?.width ?? 0;
    const h = ii?.height ?? 0;
    if (w && w < 640) continue;
    if (w && h && h > w * 1.15) continue;
    return { img: src, page: commonsFilePage(title.replace(/^File:/, "")) };
  }
  return null;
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

/* ---- 위키데이터 분류(P31)로 "여행지인지" 판별 ---- */
const CLASS_LABELS = new Map<string, string>();
/** 사람·시대·사건·단체 같은 비(非)여행 문서 */
const NONPLACE_WORDS =
  /(former|과거에|period|era\b|dynasty|왕조|시대|event|사건|\bwar\b|전쟁|battle|전투|election|선거|occupation|식민|colony|century|세기|\bperson\b|인물|company|기업|organization|단체|film|영화|novel|소설|album|음반|\bsong\b|노래|political party|정당|empire|제국|kingdom|왕국|monarchy|왕정|treaty|조약|massacre|학살|incident|\bmovement\b|운동|policy|정책|ideology|이념|religion|종교|language|언어|species)/i;
/** 도시·행정구역·섬·자연·관광지 */
const PLACE_WORDS =
  /(city|town|village|settlement|island|\bisle\b|country|sovereign state|\bstate\b|province|county|municipality|district|region|borough|capital|metropolis|commune|parish|suburb|neighbo(u)?rhood|resort|attraction|tourist|landmark|mountain|lake|river|beach|park|valley|peninsula|\bcape\b|reef|glacier|archipelago|atoll|oasis|desert|waterfall|volcano|heritage|ruins|archaeological|monument|도시|마을|주거지|섬|국가|행정 구역|지역|관광|유적|호수|해변|공원|계곡|반도|폭포|화산|군도|사막|오아시스|동네|읍|면)/i;

async function loadClassLabels(ids: string[]): Promise<void> {
  const need = [...new Set(ids)].filter((id) => id && !CLASS_LABELS.has(id));
  if (!need.length) return;
  try {
    const u = new URL("https://www.wikidata.org/w/api.php");
    u.searchParams.set("action", "wbgetentities");
    u.searchParams.set("ids", need.slice(0, 50).join("|"));
    u.searchParams.set("props", "labels");
    u.searchParams.set("languages", "ko|en");
    u.searchParams.set("format", "json");
    const d = await getJson(u.toString(), 3500);
    const ents = (d?.entities ?? {}) as Record<string, { labels?: Record<string, { value?: string }> }>;
    for (const id of need) {
      const e = ents[id];
      CLASS_LABELS.set(id, `${e?.labels?.ko?.value ?? ""} ${e?.labels?.en?.value ?? ""}`.trim());
    }
  } catch {
    /* 분류를 몰라도 검색은 계속 */
  }
}

/** 분류 라벨과 문서 제목으로 여행지(지명·도시·관광지)인지 판단 */
function isTravelPlace(title: string, p31: string[]): boolean {
  const labels = p31.map((id) => CLASS_LABELS.get(id) ?? "").join(" ").trim();
  const titleLooksPlace = typeFromTitle(title) !== "place";
  if (!labels) return titleLooksPlace;
  if (NONPLACE_WORDS.test(labels)) return false;
  if (PLACE_WORDS.test(labels)) return true;
  return titleLooksPlace;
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
  if (!pages.length) return [];

  const qids = pages.map((p) => p.pageprops?.wikibase_item ?? "").filter(Boolean);
  let ents: Awaited<ReturnType<typeof wbEntities>> = {};
  if (qids.length) {
    try {
      ents = await wbEntities(qids.slice(0, 20), false);
    } catch {
      ents = {};
    }
  }

  const rows: { title: string; qid: string; lat: number; lon: number; cq: string; p31: string[] }[] = [];
  for (const p of pages) {
    const qid = p.pageprops?.wikibase_item ?? "";
    const e = qid ? ents[qid] : undefined;
    const coord = p.coordinates?.[0];
    const claim = claimValue(e ?? {}, "P625") as { latitude?: number; longitude?: number } | undefined;
    const lat = coord?.lat ?? claim?.latitude;
    const lon = coord?.lon ?? claim?.longitude;
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    const p31 = (e?.claims?.P31 ?? [])
      .map((c) => (c.mainsnak?.datavalue?.value as { id?: string } | undefined)?.id)
      .filter((v): v is string => !!v);
    rows.push({
      title: p.title,
      qid,
      lat: lat as number,
      lon: lon as number,
      cq: (claimValue(e ?? {}, "P17") as { id?: string } | undefined)?.id ?? "",
      p31,
    });
  }

  /* 사람·시대·사건 문서가 여행지로 열리지 않게 분류 라벨을 확인하고 거른다 */
  await loadClassLabels(rows.flatMap((r) => r.p31));
  const kept = rows.filter((r) => isTravelPlace(r.title, r.p31));
  if (!kept.length) return [];

  const countryQids = [...new Set(kept.map((r) => r.cq).filter(Boolean))];
  const countries = new Map<string, { cc: string; label: string }>();
  await Promise.all(
    countryQids.slice(0, 6).map(async (cq) => {
      const info = await countryInfo(cq);
      if (info) countries.set(cq, info);
    })
  );

  const out: Cand[] = [];
  for (const r of kept) {
    const info = countries.get(r.cq);
    out.push({
      ...wikiPlace(r.title, r.lat, r.lon),
      id: r.qid ? `wiki:${r.qid}` : `wiki:${r.title}`,
      cc: info?.cc,
      country: info?.label,
    });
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
      if (c.score > dup.score) {
        const keepCc = dup.cc;
        const keepCountry = dup.country;
        Object.assign(dup, c);
        if (!dup.cc && keepCc) dup.cc = keepCc;
        if (!dup.country && keepCountry) dup.country = keepCountry;
      } else {
        if (!dup.cc && c.cc) dup.cc = c.cc;
        if (!dup.country && c.country) dup.country = c.country;
      }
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
    items.slice(0, 3).map(async (it, idx) => {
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
      /* 사진 보강(커먼즈 검색)은 첫 후보만 — 응답 시간을 지키기 위해 */
      const ph = await photoFor(title, lang, idx === 0 ? it.name : undefined);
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
