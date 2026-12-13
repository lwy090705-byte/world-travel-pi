import type { TFn, Lang } from "@/lib/i18n";
import type { Place } from "@/lib/place";
import type { Destination, PrepItemKey } from "@/lib/types";

export type SheetName = "lang" | "dest" | "origin" | "prep" | "pi" | "status";
export type TabName = "home" | "explore" | "plan" | "my";
export type RouteMode = "transit" | "drive" | "taxi";

export interface OriginPoint {
  id: string;
  label: { ko: string; en: string };
  lat: number;
  lng: number;
  /** 자유 입력 출발지일 때 지도 검색에 쓰는 원문 */
  q?: string;
}

export interface AppCtx {
  lang: Lang;
  t: TFn;
  dest: Destination;
  origin: OriginPoint;
  geoNote: string;
  /** 도착 칸에 아직 확정하지 않은 검색어 (경로 보기 버튼이 그대로 쓴다) */
  destDraft: string | null;
  setDestDraft: (v: string | null) => void;
  /** 1 π 당 원화 (실시간, 실패 시 기준값) */
  piKrw: number;
  piLive: boolean;
  setTab: (tab: TabName) => void;
  setDestId: (id: string) => void;
  openSheet: (s: SheetName) => void;
  checks: Record<string, boolean>;
  toggleCheck: (country: string, item: PrepItemKey) => void;
  piUnlocked: boolean;
  unlockPi: () => void;
  resetChecks: () => void;
  setOrigin: (o: OriginPoint) => void;
  openRoute: (destId?: string, mode?: RouteMode) => void;
  openCustomRoute: (label: string) => void;
  /** 세계 검색 결과(좌표 포함)로 상세 화면 열기 */
  openPlace: (p: Place) => void;
  /** 검색어를 지오코딩해서 상세 화면 열기 */
  openPlaceQuery: (q: string) => void;
}
