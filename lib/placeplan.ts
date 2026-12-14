import type { Key, Lang, TFn } from "./i18n";
import type { DayPlan, BudgetRow } from "./itinerary";
import type { Place } from "./place";
import { domesticFareKrw, fareEstimateKrw } from "./place";

/**
 * 검색으로 연 임의 도시(customPlace)의 3일 일정·예상 경비.
 * 데이터셋 도시처럼 숙소·맛집 실데이터가 없으므로, 도시 이름·국가·지형(섬/해안/도시)을
 * 기준으로 간이 일정을 만들고 금액은 예상치로 표시한다.
 */

export interface PlacePlanOpts {
  /** 국내(대한민국) 여행지인지 */
  kr: boolean;
  /** 해외(항공) 구간인지 */
  intl: boolean;
  /** 섬·해안 도시인지 (해변 일정 우선) */
  coastal: boolean;
  /** 서울 기준 직선 거리(km) */
  km: number;
}

/** 검색 도시의 성격(섬·해안)을 이름·유형에서 읽는다 */
export function placeTraits(place: Place): { island: boolean; coastal: boolean } {
  const type = (place.type ?? "").toLowerCase();
  const name = (place.name ?? "").toLowerCase();
  const island = /island|isle|isla|ila|île|섬|島|岛|island$/.test(`${type} ${name}`);
  const coastal =
    island ||
    /beach|coast|bay|port|harbou?r|resort|reef|해변|해수욕장|포구|해안|海滨|海滩|ビーチ|해운대/.test(
      `${type} ${name}`
    );
  return { island, coastal };
}

function spotKeys(o: PlacePlanOpts): Key[] {
  return o.coastal
    ? ["plan.spotBeach", "plan.spotNature", "plan.spotMarket"]
    : ["plan.spotCenter", "plan.spotNature", "plan.spotMarket"];
}

export function buildPlaceItinerary(place: Place, o: PlacePlanOpts, t: TFn, lang: Lang): DayPlan[] {
  void lang;
  const name = place.name;
  const [s0, s1, s2] = spotKeys(o);
  const arrive = o.kr ? t("plan.arriveDomestic", { name }) : t("plan.arrive", { airport: name });
  const hotel = t("plan.localStay");
  const food = t("plan.eatFree");

  const day1: DayPlan = {
    title: t("pi.plan1"),
    desc: t("pi.plan1d"),
    slots: [
      { time: "14:00", kind: "move", title: arrive },
      { time: "15:30", kind: "spot", title: t("plan.checkin", { hotel }) },
      { time: "17:00", kind: "spot", title: `${name} · ${t(s0)}` },
      { time: "19:00", kind: "food", title: food },
    ],
  };

  const day2: DayPlan = {
    title: t("pi.plan2"),
    desc: t("pi.plan2d"),
    slots: [
      { time: "09:30", kind: "spot", title: `${name} · ${t(s1)}` },
      { time: "12:30", kind: "food", title: food },
      { time: "14:30", kind: "free", title: t("plan.spotCafe") },
      { time: "19:00", kind: "food", title: food },
    ],
  };

  const day3: DayPlan = {
    title: t("pi.plan3"),
    desc: t("pi.plan3d"),
    slots: [
      { time: "09:30", kind: "spot", title: `${name} · ${t(s2)}` },
      { time: "12:00", kind: "shop", title: t("plan.shopping") },
      { time: "15:00", kind: "move", title: t("plan.toAirport") },
      ...(o.intl ? [{ time: "18:00", kind: "move" as const, title: t("plan.flyHome") }] : []),
    ],
  };

  return [day1, day2, day3];
}

/** 숙소 2박·식비 3일·현지 교통의 원화 기준 예상치 (해외/국내) */
const EST: Record<"kr" | "intl", { stay: number; food: number; local: number }> = {
  kr: { stay: 90000, food: 36000, local: 20000 },
  intl: { stay: 120000, food: 45000, local: 30000 },
};

export function buildPlaceBudget(
  o: PlacePlanOpts,
  t: TFn,
  money: (krw: number) => string,
  moneyRange: (low: number, high: number) => string
): { rows: BudgetRow[]; localTotal: string } {
  const base = EST[o.kr ? "kr" : "intl"];
  const stay = base.stay * 2;
  const food = base.food * 3;
  const local = base.local;
  const move = o.kr
    ? moneyRange(domesticFareKrw(o.km).low, domesticFareKrw(o.km).high)
    : `${money(fareEstimateKrw(o.km))}~`;
  const total = stay + food + local;
  return {
    localTotal: money(total),
    rows: [
      { key: "air", label: o.kr ? t("plan.placeMove") : t("plan.airFare"), value: move },
      { key: "stay", label: t("plan.placeStay"), value: money(stay) },
      { key: "food", label: t("plan.placeFood"), value: money(food) },
      { key: "local", label: t("plan.placeLocal"), value: money(local) },
    ],
  };
}

