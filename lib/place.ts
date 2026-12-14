/** 세계 검색(지오코딩) 결과와 거리·소요·요금 추정에 쓰는 공용 타입/계산 */

export interface Place {
  /** "osm:12345" | "wiki:Q92161" 같은 고유 키 */
  id: string;
  /** 표시 이름 (예: 창춘, 타이베이) */
  name: string;
  /** 보조 설명 (예: 중국 · 도시) */
  detail?: string;
  lat?: number;
  lon?: number;
  /** ISO 3166-1 alpha-2 소문자 (예: cn, tw, kr) */
  cc?: string;
  /** 국가 표시 이름 (예: 중국) */
  country?: string;
  /** city | country | state | island | ... */
  type?: string;
  /** 출처 (osm | photon | wiki | hint) */
  src?: string;
  /** 대표 사진 URL (위키백과 문서 대표 이미지) */
  img?: string;
  /** 사진 출처 문서 (저작자 표시용) */
  imgPage?: string;
}

/** 사진을 못 받았을 때 쓰는 권역별 풍경 사진 (빈 파란 박스 방지) */
const REGION_PHOTO: Record<string, string> = {
  kr: "/images/dest-gangneung.webp",
  jp: "/images/dest-tokyo.webp",
  cn: "/images/dest-shanghai.webp",
  tw: "/images/dest-taipei.webp",
  hk: "/images/dest-taipei.webp",
  mo: "/images/dest-taipei.webp",
  mn: "/images/dest-tokyo.webp",
  th: "/images/dest-bangkok.webp",
  vn: "/images/dest-danang.webp",
  sg: "/images/dest-singapore.webp",
  my: "/images/dest-singapore.webp",
  id: "/images/dest-bali.webp",
  ph: "/images/dest-bali.webp",
  kh: "/images/dest-bangkok.webp",
  la: "/images/dest-bangkok.webp",
  mm: "/images/dest-bangkok.webp",
  in: "/images/dest-singapore.webp",
  us: "/images/dest-newyork.webp",
  ca: "/images/dest-vancouver.webp",
  mx: "/images/dest-la.webp",
  gu: "/images/dest-honolulu.webp",
  mp: "/images/dest-honolulu.webp",
  br: "/images/dest-saopaulo.webp",
  ar: "/images/dest-buenosaires.webp",
  pe: "/images/dest-cusco.webp",
  gb: "/images/dest-london.webp",
  ie: "/images/dest-london.webp",
  fr: "/images/dest-paris.webp",
  es: "/images/dest-barcelona.webp",
  pt: "/images/dest-barcelona.webp",
  it: "/images/dest-rome.webp",
  gr: "/images/dest-rome.webp",
  tr: "/images/dest-rome.webp",
  de: "/images/dest-paris.webp",
  at: "/images/dest-paris.webp",
  ch: "/images/dest-paris.webp",
  nl: "/images/dest-paris.webp",
  be: "/images/dest-paris.webp",
  cz: "/images/dest-paris.webp",
  hu: "/images/dest-paris.webp",
  pl: "/images/dest-paris.webp",
  ru: "/images/dest-paris.webp",
  au: "/images/dest-sydney.webp",
  nz: "/images/dest-queenstown.webp",
  ae: "/images/dest-abudhabi.webp",
  qa: "/images/dest-abudhabi.webp",
  sa: "/images/dest-abudhabi.webp",
  eg: "/images/dest-cairo.webp",
  ma: "/images/dest-cairo.webp",
  za: "/images/dest-capetown.webp",
};

/** 권역 대표 풍경 사진 (사진이 없거나 로딩 실패했을 때) */
export function fallbackPhoto(cc?: string): string {
  return REGION_PHOTO[(cc ?? "").toLowerCase()] ?? "/images/dest-paris.webp";
}

/** 해외(항공) 구간으로 볼지 — 국내여도 300km가 넘으면 항공편 안내 */
export const INTL_MIN_KM = 300;
export function needsFlight(cc?: string, km = 0): boolean {
  const c = (cc ?? "").toLowerCase();
  return (!!c && c !== "kr") || km > INTL_MIN_KM;
}

export const DEFAULT_INTL_PREP = ["passport", "adapter", "esim", "insurance", "cash", "charger"] as const;

/** 두 좌표 사이 대권(직선) 거리 km — 10km 단위 반올림 */
export function haversineKm(a: { lat: number; lng?: number; lon?: number }, b: { lat: number; lng?: number; lon?: number }): number {
  const R = 6371.0088;
  const rad = (d: number) => (d * Math.PI) / 180;
  const aLng = a.lng ?? a.lon ?? 0;
  const bLng = b.lng ?? b.lon ?? 0;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(bLng - aLng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round((2 * R * Math.asin(Math.sqrt(h))) / 10) * 10;
}

/** 직항 기준 예상 총 소요(분): 순항 + 공항 이동·수속 약 2시간 */
export function flightEstimateMin(km: number): number {
  if (km <= 0) return 0;
  const cruise = (km / 780) * 60;
  return Math.round((cruise + 120) / 5) * 5;
}

/** 거리 기반 예상 항공 요금(원) — 편도 최저가 느낌의 추정치 */
export function fareEstimateKrw(km: number): number {
  if (km <= 0) return 0;
  return Math.round((150000 + km * 95) / 10000) * 10000;
}

/** 국내(대한민국) 장소인지 */
export function isDomesticPlace(cc?: string): boolean {
  return (cc ?? "").toLowerCase() === "kr";
}

/**
 * 검색 결과의 실효 국가 코드.
 * 위키백과·OSM 결과에 국가 코드가 비어 오는 경우가 있어, 서울에서 300km 이내면
 * 국내(kr)로 본다. (통영·울릉도처럼 cc가 비어 오는 국내 검색 도시 보정)
 */
export function effectiveCc(cc?: string, km = 0): string {
  const c = (cc ?? "").toLowerCase();
  if (c) return c;
  return km > 0 && km <= INTL_MIN_KM ? "kr" : "";
}

/** 국내 여행지로 계산할지 (cc가 비어도 300km 이내면 국내) */
export function isKrPlace(cc?: string, km = 0): boolean {
  return effectiveCc(cc, km) === "kr";
}

export interface PlaceTravel {
  hasLL: boolean;
  km: number;
  cc: string;
  kr: boolean;
  intl: boolean;
  farDomestic: boolean;
}

/** 검색한 장소의 거리·국내/해외 판정을 한 곳에서 계산한다 */
export function placeTravel(
  place: Place,
  origin: { lat: number; lng?: number; lon?: number }
): PlaceTravel {
  const hasLL = typeof place.lat === "number" && typeof place.lon === "number";
  const km = hasLL ? haversineKm(origin, { lat: place.lat as number, lon: place.lon as number }) : 0;
  const cc = effectiveCc(place.cc, km);
  const kr = cc === "kr";
  const intl = !kr && needsFlight(cc, km);
  return { hasLL, km, cc, kr, intl, farDomestic: kr && km > INTL_MIN_KM };
}

/** 국내 자동차·고속버스 예상 소요(분) — 평균 70km/h */
export function driveEstimateMin(km: number): number {
  if (km <= 0) return 0;
  return Math.round((km / 70) * 60 / 5) * 5;
}

/** 국내 이동 예상 요금(원) 범위 — 고속버스·기차 하한, 자가용(주유+통행료) 상한 */
export function domesticFareKrw(km: number): { low: number; high: number } {
  if (km <= 0) return { low: 0, high: 0 };
  const low = Math.round((1200 + km * 100) / 100) * 100;
  const high = Math.round((1500 + km * 160) / 100) * 100;
  return { low, high };
}

/** 지역별 호출 앱 */
export type RideApp = "kakao" | "grab" | "didi" | "uber";

const GRAB_CC = ["th", "vn", "id", "sg", "my", "ph", "kh", "mm", "la", "bn"];

export function rideApps(cc?: string): RideApp[] {
  const c = (cc ?? "").toLowerCase();
  if (c === "kr") return ["kakao"];
  if (GRAB_CC.includes(c)) return ["grab", "uber"];
  if (c === "cn" || c === "tw" || c === "hk" || c === "mo") return ["didi", "uber"];
  return ["uber"];
}

/** 국가 코드 → 준비물 세트 (상세 목록에 없으면 기본 해외 준비물) */
export function prepForCc(cc?: string, detailed?: Record<string, string[]>): string[] {
  const c = (cc ?? "").toLowerCase();
  if (detailed && detailed[c]?.length) return detailed[c];
  if (c === "kr") return detailed?.kr ?? ["idCard", "transitCard", "powerbank", "medicine", "umbrella", "charger"];
  return [...DEFAULT_INTL_PREP];
}
