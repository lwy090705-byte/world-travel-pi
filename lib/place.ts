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
  /** 출처 (osm | photon | wiki) */
  src?: string;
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

/** 지역별 호출 앱 */
export type RideApp = "kakao" | "grab" | "didi" | "uber";

const GRAB_CC = ["th", "vn", "id", "sg", "my", "ph", "kh", "mm", "la", "bn"];

export function rideApps(cc?: string): RideApp[] {
  const c = (cc ?? "").toLowerCase();
  if (c === "kr") return ["kakao", "uber"];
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
