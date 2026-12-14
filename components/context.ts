import type { TFn, Lang } from "@/lib/i18n";
import type { Place } from "@/lib/place";
import type { Destination, PrepItemKey } from "@/lib/types";
import type { OriginLabel } from "@/lib/links";

export type SheetName = "lang" | "dest" | "origin" | "prep" | "pi" | "status" | "login";
export type TabName = "home" | "explore" | "plan" | "my";
export type RouteMode = "transit" | "drive" | "taxi";

export interface OriginPoint {
  id: string;
  label: OriginLabel;
  lat: number;
  lng: number;
  /** 자유 입력 출발지일 때 지도 검색에 쓰는 원문 */
  q?: string;
}

/** π 로그인 사용자 (Pi Browser 밖에서는 닉네임 미리보기) */
export interface PiAccount {
  uid: string;
  username: string;
  /** Pi Browser가 아닌 일반 브라우저에서 닉네임으로 만든 미리보기 계정 */
  demo?: boolean;
}

export interface AttendanceInfo {
  /** 마지막 출석일 YYYY-MM-DD */
  last: string;
  /** 연속 출석 일수 */
  streak: number;
}

export interface AppCtx {
  lang: Lang;
  t: TFn;
  dest: Destination;
  origin: OriginPoint;
  /** 출발지 표시 이름 — '현재 위치'도 화면 언어로 바뀐다 */
  originName: string;
  geoNote: string;
  /** 도착 칸에 아직 확정하지 않은 검색어 (경로 보기 버튼이 그대로 쓴다) */
  destDraft: string | null;
  setDestDraft: (v: string | null) => void;
  /** 1 π 당 원화 (실시간, 실패 시 기준값) */
  piKrw: number;
  piLive: boolean;
  /** "1 π ≈ $0.06" — 언어별 현지 통화 */
  piRateText: string;
  /** 원화 금액 → 언어별 현지 통화 문자열 */
  money: (krw: number) => string;
  moneyRange: (low: number, high: number) => string;
  setTab: (tab: TabName) => void;
  setDestId: (id: string) => void;
  openSheet: (s: SheetName) => void;
  checks: Record<string, boolean>;
  toggleCheck: (country: string, item: PrepItemKey) => void;
  piUnlocked: boolean;
  unlockPi: () => void;
  /** 일정·프리미엄이 가리키는 여행지 — 검색으로 연 도시면 planPlace, 아니면 null */
  planPlace: Place | null;
  /** 프리미엄 잠금 키 (데이터셋 도시 id 또는 place:<id>) */
  planKey: string;
  resetChecks: () => void;
  setOrigin: (o: OriginPoint) => void;
  openRoute: (destId?: string, mode?: RouteMode) => void;
  openCustomRoute: (label: string) => void;
  /** 세계 검색 결과(좌표 포함)로 상세 화면 열기 */
  openPlace: (p: Place) => void;
  /** 검색어를 지오코딩해서 상세 화면 열기 */
  openPlaceQuery: (q: string) => void;

  /* ---- π 로그인 · 포인트 ---- */
  account: PiAccount | null;
  setAccount: (a: PiAccount | null) => void;
  openLogin: () => void;
  /** 저장해 둔 3일 일정(잠금 해제) 수 */
  savedPlans: number;
  points: number;
  attendance: AttendanceInfo;
  checkedInToday: boolean;
  checkIn: () => void;
  /** 포인트로 프리미엄을 여는 데 드는 포인트 */
  pointsCost: number;
  spendPoints: () => boolean;
}
