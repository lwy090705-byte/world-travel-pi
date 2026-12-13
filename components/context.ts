import type { TFn, Lang } from "@/lib/i18n";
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
}
