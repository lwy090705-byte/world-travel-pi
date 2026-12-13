import type { TFn, Lang } from "@/lib/i18n";
import type { Destination, PrepItemKey } from "@/lib/types";

export type SheetName = "lang" | "dest" | "origin" | "destinfo" | "prep" | "pi";
export type TabName = "home" | "transit" | "drive" | "stay";

export interface OriginPoint {
  id: string;
  label: { ko: string; en: string };
  lat: number;
  lng: number;
}

export interface AppCtx {
  lang: Lang;
  t: TFn;
  dest: Destination;
  origin: OriginPoint;
  geoNote: string;
  setTab: (tab: TabName) => void;
  setDestId: (id: string) => void;
  openSheet: (s: SheetName) => void;
  checks: Record<string, boolean>;
  toggleCheck: (country: string, item: PrepItemKey) => void;
  piUnlocked: boolean;
  unlockPi: () => void;
  resetChecks: () => void;
}
